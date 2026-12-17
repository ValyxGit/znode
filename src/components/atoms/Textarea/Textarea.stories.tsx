import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Textarea } from './Textarea';

const meta = {
  component: Textarea,
  args: {
    fieldName: 'reason',
    label: 'Why should this invoice be written off?',
    placeholder: 'Add a short reason for the auditor',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), 'Duplicate');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'reason',
      component: 'Textarea',
      value: 'Duplicate',
      trigger: 'input',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: 'Customer paid by cheque; the bank entry is missing.', description: 'Visible to your team only.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveValue('Customer paid by cheque; the bank entry is missing.');
  },
};

export const Required: Story = {
  args: { required: true, value: 'x' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.clear(canvas.getByRole('textbox'));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '', valid: false }));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

/** A read-only field takes no focus, from a click, its label or Tab, so it shows no caret or focus ring. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: 'Approved by Priya on 12 Nov.' },
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Why should this invoice be written off?' });
    await expect(textarea).toHaveAttribute('readonly');
    await userEvent.click(textarea);
    await expect(textarea).not.toHaveFocus();
    await userEvent.click(canvas.getByText('Why should this invoice be written off?'));
    await expect(textarea).not.toHaveFocus();
    await userEvent.tab();
    await expect(textarea).not.toHaveFocus();
  },
};

/** `rows` must be between 2 and 20. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { rows: 100 },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'Textarea', path: '/rows' }));
  },
};
