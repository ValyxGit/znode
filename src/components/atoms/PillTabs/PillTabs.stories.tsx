import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { PillTabs } from './PillTabs';

const meta = {
  component: PillTabs,
  args: {
    fieldName: 'view',
    label: 'Show',
    options: [
      { value: 'customers', label: 'Customers' },
      { value: 'groups', label: 'Groups' },
      { value: 'regions', label: 'Regions' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof PillTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('tab', { name: 'Customers' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('tab', { name: 'Groups' }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'view',
      component: 'PillTabs',
      value: 'groups',
      trigger: 'commit',
      valid: true,
    });
    // The white pill slides under the new tab (250ms); let it settle before the a11y check samples colours.
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

export const WithValue: Story = {
  args: { value: 'regions' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'Regions' })).toHaveAttribute('aria-selected', 'true');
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
    for (const tab of canvas.getAllByRole('tab')) await expect(tab).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 'groups' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Customers' }));
    await expect(canvas.getByRole('tab', { name: 'Groups' })).toHaveAttribute('aria-selected', 'true');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** At least two tabs are needed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ value: 'only', label: 'Only' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'PillTabs', kind: 'props', path: '/options' }),
    );
  },
};
