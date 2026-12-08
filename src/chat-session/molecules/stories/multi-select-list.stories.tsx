import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * Pattern index — canonical stories live under **Chat session → Atoms → multi-select-list**.
 */
const meta = {
  title: 'Chat session/Molecules/Multi-select list',
  id: 'molecules-chat-session-molecules-multi-select-list',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '**Pattern stub.** Open **Atoms → multi-select-list** for live states. Organism **`TabbedMultiSelect`** adds tabs, groups, and card submit.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SeeAtomsSidebar: Story = {
  name: 'See Atoms sidebar',
  render: () => (
    <p className="text-p-sm text-muted-foreground">
      Use <strong>Chat session / Atoms / multi-select-list</strong> for maintained stories.
    </p>
  ),
};
