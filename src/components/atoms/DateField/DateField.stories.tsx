import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { DateField } from './DateField';

const meta = {
  component: DateField,
  args: { fieldName: 'dueDate', label: 'Due date', onChange: fn(), onError: fn() },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Due date'), '31/03/2026');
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
    await expect(canvas.getByLabelText('Due date')).toHaveValue('15/01/2026');
  },
};

/** The icon opens the calendar; picking a day fills the field, closes it and commits. */
export const Calendar: Story = {
  args: { value: '2026-01-15', min: '2026-01-05' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open calendar' }));
    const calendar = await screen.findByRole('dialog', { name: 'Choose a date' });
    await waitFor(() => expect(screen.getByRole('button', { name: /15 January 2026/ })).toHaveFocus());
    await expect(screen.getByRole('button', { name: / 2 January 2026/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /20 January 2026/ }));
    await waitFor(() => expect(calendar).not.toBeInTheDocument());
    await expect(canvas.getByLabelText('Due date')).toHaveValue('20/01/2026');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: '2026-01-20', trigger: 'commit', valid: true }),
    );
  },
};

/** Alt+Down in the field opens the calendar too. It is left open here, to review its look. */
export const CalendarOpen: Story = {
  args: { value: '2026-01-15' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByLabelText('Due date'));
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeVisible());
  },
};

/** A date outside `min`/`max` is sent with `valid: false`. */
export const WithRange: Story = {
  args: { min: '2026-04-01', max: '2027-03-31', value: '2026-03-01' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Choose 1 Apr 2026 or later.')).toBeVisible();
  },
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
