import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ListEditor } from './ListEditor';

const categories = [
  'Document missing from customer’s ledger',
  'Document missing from your ledger',
  'Document amount mismatch',
  'Buyer debit note missing from your ledger',
  'Other differences to review',
];

const meta = {
  component: ListEditor,
  args: {
    fieldName: 'categories',
    label: 'Categories',
    itemLabel: 'Category',
    addLabel: 'Add category',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof ListEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Design repo "Edit difference categories", starting empty. Adding focuses the new field. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add category' }));
    await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Category 1' })).toHaveFocus());
    await userEvent.keyboard('Short shipments');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'categories',
      component: 'ListEditor',
      value: ['Short shipments'],
      trigger: 'commit',
      valid: true,
    });
  },
};

/** "Copy and edit" on the standard list. A repeated category is flagged and makes the list invalid. */
export const WithValue: Story = {
  args: { value: categories },
  play: async ({ args, canvas, userEvent }) => {
    const last = canvas.getByRole('textbox', { name: 'Category 5' });
    await userEvent.clear(last);
    await userEvent.type(last, 'document amount MISMATCH');
    await expect(last).toHaveAccessibleDescription('Repeats Category 3.');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        valid: false,
        issues: [{ path: '/4', message: 'Category 5 repeats Category 3.' }],
      }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Delete Category 5' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: categories.slice(0, 4), valid: true, trigger: 'commit' }),
    );
  },
};

export const Required: Story = {
  args: { required: true, value: [''] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Category 1' }), 'x');
    await userEvent.clear(canvas.getByRole('textbox', { name: 'Category 1' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: false }));
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: categories.slice(0, 2) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Category 1' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Add category' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: categories.slice(0, 2) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Category 2' })).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
};

/** At `minItems` the delete buttons switch off; at `maxItems` the add button does. */
export const Limits: Story = {
  args: { value: ['Short shipments', 'Promotional deductions'], minItems: 2, maxItems: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delete Category 1' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Add category' })).toBeDisabled();
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // `maxItems` must be at least 1.
  args: { maxItems: 0 },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/maxItems' }));
  },
};
