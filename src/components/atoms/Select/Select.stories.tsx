import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { Select } from './Select';

const meta = {
  component: Select,
  args: {
    fieldName: 'currency',
    label: 'Currency',
    options: [
      { value: 'INR', label: 'Indian rupee (INR)' },
      { value: 'USD', label: 'US dollar (USD)' },
      { value: 'EUR', label: 'Euro (EUR)' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Currency' }));
    await userEvent.click(await screen.findByRole('option', { name: 'US dollar (USD)' }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'currency',
      component: 'Select',
      value: 'USD',
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: 'INR', description: 'Amounts are converted at the RBI reference rate.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toHaveTextContent('Indian rupee (INR)');
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('*')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 'EUR' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await expect(screen.queryByRole('listbox')).toBeNull();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Option values must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ value: '', label: 'None' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Select', kind: 'props', path: '/options/0/value' }),
    );
  },
};
