import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { RecipientReview } from './RecipientReview';

const meta = {
  component: RecipientReview,
  args: {
    fieldName: 'recipients',
    label: 'Recipients',
    countLabel: '{count} ready',
    options: [
      { value: 'juniper', label: 'Juniper Studio', email: 'hello@juniper.example', group: 'Design', status: 'Ready' },
      { value: 'cedar', label: 'Cedar Workspace', email: 'hello@cedar.example', group: 'Research', status: 'Ready' },
      { value: 'willow', label: 'Willow Launch', group: 'Design', status: 'Missing email' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof RecipientReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17255-12331' },
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include Cedar Workspace' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include Juniper Studio' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'recipients',
      component: 'RecipientReview',
      value: ['juniper', 'cedar'],
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('2 ready');
  },
};

export const WithValue: Story = {
  args: { value: ['juniper', 'cedar'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Select all shown recipients' })).toBePartiallyChecked();
  },
};

/** Select-all only covers the rows shown by the search and the status filter. */
export const FilterThenSelectAll: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Status: All statuses' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Missing email' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all shown recipients' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['juniper', 'cedar'] }));
    await userEvent.type(canvas.getByRole('searchbox'), 'cedar');
    await expect(canvas.getAllByRole('row')).toHaveLength(2);
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include Juniper Studio' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include Juniper Studio' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: [], valid: false }));
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: ['juniper'] },
  play: async ({ canvas }) => {
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: ['juniper'] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include Cedar Workspace' }));
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Every recipient needs a `value`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ label: 'No value' } as never] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'RecipientReview', kind: 'props', path: '/options/0/value' }),
    );
  },
};
