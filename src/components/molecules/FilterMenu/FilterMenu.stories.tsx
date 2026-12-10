import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { FilterMenu } from './FilterMenu';

const meta = {
  component: FilterMenu,
  args: {
    fieldName: 'status',
    label: 'Status',
    allLabel: 'All statuses',
    searchPlaceholder: 'Search statuses',
    options: [
      { value: 'matched', label: 'Matched' },
      { value: 'below', label: 'Below target' },
      { value: 'none', label: 'No data found' },
      { value: 'above', label: 'Above target' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof FilterMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ticking stages the choice; only Apply sends it. */
export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17254-12229' },
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Status: All statuses' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Matched' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Above target' }));
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'status',
      component: 'FilterMenu',
      value: ['below', 'none'],
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByRole('button', { name: 'Status: 2 selected' })).toBeVisible();
  },
};

export const WithValue: Story = {
  args: { value: ['below'] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Status: Below target' }));
    await expect(await screen.findByRole('checkbox', { name: 'All statuses' })).toBePartiallyChecked();
  },
};

/** A funnel beside a column heading; brand-coloured while a filter is applied. */
export const IconTrigger: Story = {
  args: { trigger: 'icon' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filter Status: All statuses' }));
    await userEvent.type(await screen.findByRole('textbox', { name: 'Search statuses' }), 'target');
    await expect(screen.queryByRole('checkbox', { name: 'Matched' })).toBeNull();
    await expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  },
};

/** A filter is never empty: Apply stays disabled until at least one value is ticked. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Status: All statuses' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'All statuses' }));
    await expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Status: All statuses' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: ['matched'] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Status: Matched' }));
    await expect(await screen.findByRole('button', { name: 'Apply' })).toBeDisabled();
  },
};

/** `label` names the trigger and is required. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: undefined as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FilterMenu', kind: 'props', path: '/label' }),
    );
  },
};
