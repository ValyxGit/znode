import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { RecipientInput } from './RecipientInput';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: RecipientInput,
  args: {
    fieldName: 'to',
    label: 'Send to',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof RecipientInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Send to' });
    await userEvent.type(input, 'hello@juniper.example{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'to',
      component: 'RecipientInput',
      value: ['hello@juniper.example'],
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByRole('button', { name: 'Remove hello@juniper.example' })).toBeVisible();
    await expect(input).toHaveValue('');
  },
};

export const WithValue: Story = {
  args: { value: ['hello@juniper.example', 'ops@juniper.example'] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove ops@juniper.example' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: ['hello@juniper.example'], trigger: 'commit' }),
    );
    await expect(canvas.getByRole('textbox')).toHaveFocus();
  },
};

/** One line of a larger form: the label sits beside the chips (Figma "Email builder / Default", To row). */
export const Row: Story = {
  parameters: figma('17021-773'),
  args: { label: 'To', appearance: 'row', value: ['hello@juniper.example'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'To' })).toHaveAttribute('placeholder', 'Add email address');
  },
};

/** A 320px screen: a long address wraps, so it can be read in full. */
export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: { label: 'To', appearance: 'row', value: ['accounts.payable@juniper-studio.example'] },
  play: async ({ canvas }) => {
    const address = canvas.getByText('accounts.payable@juniper-studio.example');
    await expect(address.scrollWidth).toBeLessThanOrEqual(address.clientWidth);
    await expect(getComputedStyle(address).textOverflow).toBe('clip');
    await expect(canvas.getByRole('button', { name: /^Remove/ })).toBeVisible();
  },
};

/** Text that is not an address stays in the field with a message; pasted lists are split. */
export const InvalidAddress: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox');
    await userEvent.type(input, 'a@b.co, juniper{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['a@b.co'] }));
    await expect(input).toHaveValue('juniper');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByRole('alert')).toHaveTextContent('"juniper" is not an email address.');
  },
};

export const WithSuggestions: Story = {
  args: {
    options: [
      { value: 'hello@juniper.example', label: 'Juniper Studio' },
      { value: 'design@northwind.example', label: 'Northwind design' },
    ],
  },
  play: async ({ canvas }) => {
    // A suggestion list makes the field a combobox.
    await expect(canvas.getByRole('combobox', { name: 'Send to' })).toHaveAttribute('list');
  },
};

/** Design repo "TDS batch follow-up": a role instead of an address. The chip shows the role's name; the value keeps its key. */
export const Roles: Story = {
  args: {
    roles: [
      { value: 'primary-billing', label: 'Primary billing contact' },
      { value: 'accounts-payable', label: 'Accounts payable' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Send to' });
    await expect(field).toHaveAttribute('placeholder', 'Add role or email address');
    await userEvent.type(field, 'Primary billing contact{Enter}');
    await expect(canvas.getByRole('button', { name: 'Remove Primary billing contact' })).toBeInTheDocument();
    await userEvent.type(field, 'ap@juniper.example{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: ['primary-billing', 'ap@juniper.example'], valid: true }),
    );
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: ['hello@juniper.example'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: ['hello@juniper.example'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/** `value` holds something that is not an email address. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { value: ['juniper@'] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'RecipientInput', kind: 'props', path: '/value/0' }),
    );
  },
};
