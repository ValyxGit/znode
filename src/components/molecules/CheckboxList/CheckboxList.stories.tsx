import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { CheckboxList } from './CheckboxList';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: CheckboxList,
  args: {
    fieldName: 'ledgers',
    label: 'Ledgers to reconcile',
    options: [
      { value: 'hdfc-current', label: 'HDFC Current A/c' },
      { value: 'icici-od', label: 'ICICI Overdraft', description: 'Last reconciled in October' },
      { value: 'petty-cash', label: 'Petty cash' },
      { value: 'sbi-escrow', label: 'SBI Escrow', disabled: true },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof CheckboxList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Petty cash/ }));
    await userEvent.click(canvas.getByRole('checkbox', { name: /HDFC Current/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'ledgers',
      component: 'CheckboxList',
      value: ['hdfc-current', 'petty-cash'],
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: ['icici-od'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: /ICICI Overdraft/ })).toBeChecked();
  },
};

/** Search filters the options; "Select all" ticks the visible, enabled ones. */
export const SearchAndSelectAll: Story = {
  args: { searchable: true, allowSelectAll: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'c');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: ['hdfc-current', 'icici-od', 'petty-cash'] }),
    );
  },
};

/** `meta` puts short muted text at the end of a row (Figma "Recipient checklist"). */
export const WithMeta: Story = {
  parameters: figma('17255-12203'),
  args: {
    fieldName: 'recipients',
    label: 'Who should get this email?',
    options: [
      { value: 'cedar', label: 'Cedar Workspace', meta: 'Design' },
      { value: 'juniper', label: 'Juniper Studio', meta: 'Research' },
      { value: 'willow', label: 'Willow Launch', meta: 'Design' },
    ],
    value: ['cedar', 'juniper'],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Design')).toHaveLength(2);
    await expect(canvas.getByRole('checkbox', { name: /Juniper Studio/ })).toBeChecked();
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
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: ['petty-cash'] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /HDFC Current/ }));
    await expect(canvas.getByRole('checkbox', { name: /HDFC Current/ })).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Options use `value`, not `id`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ id: 'a', label: 'A' }] as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'CheckboxList', kind: 'props' }),
    );
  },
};
