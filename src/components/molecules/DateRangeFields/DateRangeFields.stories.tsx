import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { DateRangeFields } from './DateRangeFields';

const meta = {
  component: DateRangeFields,
  args: { fieldName: 'period', label: 'Statement period', onChange: fn(), onError: fn() },
} satisfies Meta<typeof DateRangeFields>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Start date'), '01/04/2026');
    await userEvent.type(canvas.getByLabelText('End date'), '30/06/2026');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'period',
      component: 'DateRangeFields',
      value: { start: '2026-04-01', end: '2026-06-30' },
      trigger: 'input',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: {
    value: { start: '2026-01-01', end: '2026-03-31' },
    description: 'Transactions in this period are matched against the ledger.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('End date')).toHaveValue('31/03/2026');
  },
};

/** An end before the start shows an inline message and is sent with `valid: false`. */
export const EndBeforeStart: Story = {
  args: { value: { start: '2026-03-31', end: '2026-01-01' }, startLabel: 'From', endLabel: 'To' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The end date must be on or after the start date.')).toBeVisible();
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Start date')).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Start date')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: { start: '2026-01-01', end: '2026-03-31' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('End date')).toHaveAttribute('readonly');
  },
};

/** The value is an object with `start` and `end`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { value: { start: '2026-01-01' } as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'DateRangeFields', kind: 'props', path: '/value/end' }),
    );
  },
};
