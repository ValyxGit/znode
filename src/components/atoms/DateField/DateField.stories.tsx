import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { DateField } from './DateField';

const meta = {
  component: DateField,
  args: { fieldName: 'dueDate', label: 'Due date', onChange: fn(), onError: fn() },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Due date'), '2026-03-31');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'dueDate',
      component: 'DateField',
      value: '2026-03-31',
      trigger: 'input',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: '2026-01-15', description: 'The invoice is overdue after this date.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Due date')).toHaveValue('2026-01-15');
  },
};

/** A date outside `min`/`max` is sent with `valid: false`. */
export const WithRange: Story = {
  args: { min: '2026-04-01', max: '2027-03-31', value: '2026-03-01' },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/Due date/)).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Due date')).toBeDisabled();
  },
};

/**
 * A read-only date takes no focus, from a click, its label or Tab, so it shows no caret or focus ring; a click
 * doesn't reach it (nor open the picker).
 */
export const ReadOnly: Story = {
  args: { readOnly: true, value: '2026-01-15' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Due date');
    await expect(input).toHaveAttribute('readonly');
    await expect(getComputedStyle(input).pointerEvents).toBe('none');
    await userEvent.click(canvas.getByText('Due date'));
    await expect(input).not.toHaveFocus();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};

/** The value must be YYYY-MM-DD. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { value: '15/01/2026' as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'DateField', kind: 'props', path: '/value' }),
    );
  },
};
