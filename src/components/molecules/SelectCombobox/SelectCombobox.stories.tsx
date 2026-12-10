import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { SelectCombobox } from './SelectCombobox';

const meta = {
  component: SelectCombobox,
  args: {
    fieldName: 'customer',
    label: 'Customer',
    options: [
      { value: 'acme', label: 'Acme Traders Pvt Ltd' },
      { value: 'globex', label: 'Globex Exports' },
      { value: 'initech', label: 'Initech Solutions' },
      { value: 'umbrella', label: 'Umbrella Pharma', disabled: true },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof SelectCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }));
    await userEvent.click(await screen.findByRole('option', { name: /Globex/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'customer',
      component: 'SelectCombobox',
      value: 'globex',
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: 'initech', description: 'Only customers with open invoices are listed.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toHaveTextContent('Initech Solutions');
  },
};

/** Typing filters the list. */
export const Search: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.type(await screen.findByPlaceholderText('Search…'), 'glob');
    await expect(screen.getAllByRole('option')).toHaveLength(1);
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
  args: { readOnly: true, value: 'initech' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await expect(screen.queryByRole('listbox')).toBeNull();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Options need a non-empty `value`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ value: '', label: 'Nobody' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'SelectCombobox', kind: 'props', path: '/options/0/value' }),
    );
  },
};
