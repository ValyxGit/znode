import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { DateRange } from './DateRange';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: DateRange,
  args: {
    fieldName: 'period',
    label: 'Which period should I reconcile?',
    options: [
      { value: 'q1-fy27', label: 'Q1 FY27', start: '2026-04-01', end: '2026-06-30' },
      { value: 'q2-fy27', label: 'Q2 FY27', start: '2026-07-01', end: '2026-09-30' },
      { value: 'fy26', label: 'FY 2025–26', start: '2025-04-01', end: '2026-03-31' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof DateRange>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17021-343'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Q2 FY27/ }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'period',
      component: 'DateRange',
      value: { start: '2026-07-01', end: '2026-09-30', option: 'q2-fy27' },
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: { start: '2025-04-01', end: '2026-03-31', option: 'fy26' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /FY 2025–26/ })).toHaveAttribute('aria-checked', 'true');
  },
};

/** The custom row expands two date fields; their dates become the answer, without `option`. */
export const CustomRange: Story = {
  parameters: figma('17021-381'),
  args: { min: '2024-04-01', description: 'Statements before April 2024 are archived.' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Custom range/ }));
    await userEvent.type(canvas.getByLabelText('Start date'), '01/01/2026');
    await userEvent.type(canvas.getByLabelText('End date'), '31/01/2026');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'period',
      component: 'DateRange',
      value: { start: '2026-01-01', end: '2026-01-31' },
      trigger: 'input',
      valid: true,
    });
  },
};

/** A custom range from an earlier answer opens the custom row. */
export const WithCustomValue: Story = {
  args: { value: { start: '2026-01-01', end: '2026-01-31' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('End date')).toHaveValue('31/01/2026');
  },
};

/** A period that is neither a preset nor a pair of dates, in the user's words. */
export const WithOther: Story = {
  args: { allowOther: true, otherPlaceholder: 'Describe the period' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Other' }), 'Diwali week');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'period',
      component: 'DateRange',
      value: { start: '', end: '', other: 'Diwali week' },
      trigger: 'input',
      valid: true,
    });
  },
};

export const PresetsOnly: Story = { args: { allowCustomRange: false, showShortcuts: false } };

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: { start: '2026-04-01', end: '2026-06-30', option: 'q1-fy27' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Q2 FY27/ }));
    await expect(canvas.getByRole('radio', { name: /Q1 FY27/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Preset dates must be YYYY-MM-DD. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ value: 'q1', label: 'Q1', start: '1 Apr 2026', end: '2026-06-30' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'DateRange', kind: 'props', path: '/options/0/start' }),
    );
  },
};
