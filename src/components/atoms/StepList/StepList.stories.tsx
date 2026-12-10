import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { StepList } from './StepList';

const meta = {
  component: StepList,
  args: {
    label: 'Workflow steps',
    steps: [
      { label: 'Download Form 26AS from TRACES', description: 'Every quarter, on the 15th' },
      { label: 'Match TDS credits against your ledger' },
      { label: 'Draft a follow-up for each mismatch', description: 'Sent only after you approve it' },
      { label: 'Record replies and update the ledger' },
    ],
    onError: fn(),
  },
} satisfies Meta<typeof StepList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Design repo "TDS workflow draft", without the box. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Workflow steps' });
    await expect(list.querySelectorAll('li')).toHaveLength(4);
    await expect(list).toHaveTextContent('Sent only after you approve it');
  },
};

/** Design repo "TDS workflow draft": a box the user can fold away. */
export const Collapsible: Story = {
  args: { collapsible: true },
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('list', { name: 'Workflow steps' });
    await expect(list).toBeVisible();
    await userEvent.click(canvas.getByText('Workflow steps'));
    await expect(list).not.toBeVisible();
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // A list needs at least one step.
  args: { steps: [] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/steps' }));
  },
};
