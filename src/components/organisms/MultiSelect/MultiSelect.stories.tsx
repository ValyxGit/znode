import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { MultiSelect } from './MultiSelect';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: MultiSelect,
  args: {
    fieldName: 'customers',
    label: 'Which customers should get a reminder?',
    options: [
      { value: 'acme', label: 'Acme Traders', description: '₹2,40,000 overdue' },
      { value: 'globex', label: 'Globex Exports', description: '₹1,12,500 overdue' },
      { value: 'initech', label: 'Initech Solutions', description: '₹86,000 overdue' },
      { value: 'umbrella', label: 'Umbrella Pharma', description: '₹43,500 overdue' },
      { value: 'wayne', label: 'Wayne Logistics', description: '₹19,800 overdue' },
    ],
    groups: [
      { value: 'north', label: 'North region', members: ['acme', 'initech'] },
      { value: 'export', label: 'Export customers', members: ['globex', 'wayne'] },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17021-431'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Globex Exports/ }));
    await userEvent.click(canvas.getByRole('checkbox', { name: /Acme Traders/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'customers',
      component: 'MultiSelect',
      value: { selected: ['acme', 'globex'] },
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('2 selected');
  },
};

export const WithValue: Story = {
  args: { value: { selected: ['umbrella', 'wayne'] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: /Wayne Logistics/ })).toBeChecked();
  },
};

/** Picking a group replaces the selection with its members and returns to the list. */
export const PickGroup: Story = {
  parameters: figma('17254-12256'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Groups' }));
    await userEvent.click(canvas.getByRole('radio', { name: /Export customers/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: { selected: ['globex', 'wayne'] }, trigger: 'commit' }),
    );
    await expect(canvas.getByRole('checkbox', { name: /Globex Exports/ })).toBeChecked();
  },
};

/** Free text from "Other" is sent next to the ticked options. */
export const WithOther: Story = {
  args: { groups: undefined, allowOther: true, otherLabel: 'Someone else', otherPlaceholder: 'Customer name' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: /Someone else/ }), 'Stark');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: { selected: [], other: 'Stark' }, trigger: 'input', valid: true }),
    );
  },
};

/** The host shows its own count, e.g. beside the submit button. */
export const WithoutCount: Story = {
  args: { showCount: false, value: { selected: ['acme'] } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('status')).toBeNull();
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
    await expect(canvas.getByRole('checkbox', { name: /Acme Traders/ })).toBeDisabled();
    await expect(canvas.getByRole('tab', { name: 'Groups' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: { selected: ['acme'] } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Globex Exports/ }));
    await expect(canvas.getByRole('checkbox', { name: /Globex Exports/ })).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** A group needs at least one member. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { groups: [{ value: 'empty', label: 'Empty group', members: [] }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'MultiSelect', kind: 'props', path: '/groups/0/members' }),
    );
  },
};
