import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FileDropTarget } from './FileDropTarget';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: FileDropTarget,
  args: {
    fieldName: 'source',
    label: 'Drop CSV here',
    accept: '.csv',
    maxSize: 1024 * 1024,
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof FileDropTarget>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A native drag event: Testing Library's fireEvent copies a DataTransfer into an empty one. */
function drag(target: Element, type: 'dragenter' | 'dragover' | 'drop', files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
}

const csv = () => new File(['date,amount\n2026-01-02,1200'], 'hdfc-jan.csv', { type: 'text/csv' });

/** Click to browse (Figma "File upload / Empty"). The muted line is built from `accept` and `maxSize`. */
export const Default: Story = {
  parameters: figma('17021-1053'),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText('Drop CSV here');
    await expect(input).toHaveAccessibleDescription('CSV · Up to 1 MB');
    await userEvent.upload(input, csv());
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'source',
      component: 'FileDropTarget',
      value: [{ name: 'hdfc-jan.csv', size: 27, type: 'text/csv', file: expect.any(File) }],
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByText('hdfc-jan.csv · 27 B')).toBeVisible();
  },
};

/** Dragging files over the box highlights it; dropping sends them up. */
export const Drop: Story = {
  args: { allowMultiple: true, label: 'Drop files here' },
  play: async ({ args, canvasElement, canvas }) => {
    const box = canvasElement.querySelector<HTMLElement>('[data-slot="file-drop-target"]')!;
    const files = [csv(), new File(['a'], 'icici-jan.csv', { type: 'text/csv' })];
    drag(box, 'dragenter', files);
    await waitFor(() => expect(box).toHaveAttribute('data-dragging', 'true'));
    drag(box, 'drop', files);
    await waitFor(() => expect(box).not.toHaveAttribute('data-dragging'));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [expect.objectContaining({ name: 'hdfc-jan.csv' }), expect.objectContaining({ name: 'icici-jan.csv' })],
      }),
    );
    await expect(canvas.getByText('2 files')).toBeVisible();
  },
};

/** A dropped file outside `accept` is left out with a message (the browser checks only picked files). */
export const Rejected: Story = {
  play: async ({ args, canvasElement, canvas }) => {
    const box = canvasElement.querySelector<HTMLElement>('[data-slot="file-drop-target"]')!;
    drag(box, 'drop', [new File(['%PDF'], 'statement.pdf', { type: 'application/pdf' })]);
    await expect(await canvas.findByRole('alert')).toHaveTextContent('statement.pdf is not an accepted file type.');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const WithValue: Story = {
  args: { value: [{ name: 'hdfc-jan.csv', size: 48_200, type: 'text/csv' }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('hdfc-jan.csv · 47 KB')).toBeVisible();
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Drop CSV here')).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Drop CSV here')).toBeDisabled();
  },
};

/** Read-only shows the chosen file and takes no more. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: [{ name: 'hdfc-jan.csv', size: 48_200, type: 'text/csv' }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Drop CSV here')).toBeDisabled();
    await expect(canvas.getByText('hdfc-jan.csv · 47 KB')).toBeVisible();
  },
};

/** `maxSize` must be at least 1. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { maxSize: 0 },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileDropTarget', kind: 'props', path: '/maxSize' }),
    );
  },
};
