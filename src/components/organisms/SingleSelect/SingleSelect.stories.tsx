import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SingleSelect } from './SingleSelect';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: SingleSelect,
  args: {
    fieldName: 'period',
    label: 'Which period should I reconcile?',
    options: [
      { value: 'q1', label: 'Q1 FY26' },
      { value: 'q2', label: 'Q2 FY26' },
      { value: 'q3', label: 'Q3 FY26' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof SingleSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17021-512'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Q2 FY26/ }));

    await expect(canvas.getByRole('radio', { name: /Q2 FY26/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      value: 'q2',
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: 'q1' },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('radio', { name: /Q1 FY26/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const WithDescriptions: Story = {
  args: {
    description: 'I will compare the ledger against the bank statement for this period.',
    options: [
      { value: 'q1', label: 'Q1 FY26', description: 'Apr 1 – Jun 30' },
      { value: 'q2', label: 'Q2 FY26', description: 'Jul 1 – Sep 30' },
      { value: 'q3', label: 'Q3 FY26', description: 'Oct 1 – Dec 31', disabled: true },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Apr 1 – Jun 30')).toBeVisible();
    await expect(canvas.getByRole('radio', { name: /Q3 FY26/ })).toBeDisabled();
  },
};

export const WithOther: Story = {
  args: { allowOther: true, otherLabel: 'Another period', otherPlaceholder: 'Type a period' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Another period' }), 'FY25');

    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      value: 'FY25',
      trigger: 'input',
      valid: true,
    });
  },
};

/** Bordered cards with an icon, for a few options that each lead somewhere (Figma "Source picker"). */
export const Cards: Story = {
  parameters: figma('17021-489'),
  args: {
    fieldName: 'source',
    label: 'Add a data source',
    appearance: 'cards',
    options: [
      {
        value: 'connect',
        label: 'Connect securely',
        description: 'Use a connected workspace as the source.',
        icon: 'lock',
      },
      { value: 'upload', label: 'Upload instead', description: 'Choose a CSV file from your device.', icon: 'upload' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.queryByText('1')).toBeNull();
    await userEvent.click(canvas.getByRole('radio', { name: /Upload instead/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: 'upload', trigger: 'commit', valid: true }),
    );
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('radio', { name: /Connect securely/ })).toHaveAttribute('aria-checked', 'true');
  },
};

export const Required: Story = {
  args: { required: true, allowOther: true },
  play: async ({ args, canvas, userEvent }) => {
    const other = canvas.getByRole('textbox', { name: 'Other' });
    await userEvent.type(other, 'x');
    await userEvent.clear(other);

    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      value: '',
      trigger: 'input',
      valid: false,
      issues: [{ path: '/', message: 'This field is required.' }],
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'q2' },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 'q1' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Q2 FY26/ }));

    await expect(canvas.getByRole('radio', { name: /Q1 FY26/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const KeyboardShortcuts: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Q1 FY26/ }));
    await userEvent.keyboard('3');
    await expect(canvas.getByRole('radio', { name: /Q3 FY26/ })).toHaveAttribute('aria-checked', 'true');

    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('radio', { name: /Q2 FY26/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'q2', trigger: 'commit' }));
  },
};

export const WithoutShortcuts: Story = {
  args: { showShortcuts: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Q1 FY26' })).not.toHaveAttribute('aria-keyshortcuts');
  },
};

/** `options` must have at least one entry: the component reports the error and shows a fallback instead. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('couldn’t be shown');
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(args.onError).toHaveBeenCalledTimes(1);
    await expect(args.onError).toHaveBeenCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      componentChain: ['SingleSelect'],
      kind: 'props',
      path: '/options',
      message: 'Expected array length to be greater or equal to 1',
    });
  },
};
