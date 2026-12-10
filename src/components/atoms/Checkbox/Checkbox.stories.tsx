import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Checkbox } from './Checkbox';

const meta = {
  component: Checkbox,
  args: { fieldName: 'includeArchived', label: 'Include archived invoices', onChange: fn(), onError: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Include archived invoices' }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'includeArchived',
      component: 'Checkbox',
      value: true,
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: true, description: 'Archived invoices are older than 24 months.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeChecked();
  },
};

export const Required: Story = {
  args: { label: 'I confirm these figures are final', required: true, value: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(args.onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        value: false,
        valid: false,
        issues: [{ path: '/', message: 'This field is required.' }],
      }),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(canvas.getByRole('checkbox')).toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** `label` is required. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: undefined },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Checkbox', kind: 'props', path: '/label' }),
    );
  },
};
