import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatCardHeader } from './ChatCardHeader';

const meta = {
  title: 'Chat session/Atoms/Chat card header',
  id: 'molecules-chat-session-molecules-parts',
  component: ChatCardHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Title + description chrome inside thread cards. See **Molecules → Multi-select scope** for full block flows.',
      },
    },
  },
} satisfies Meta<typeof ChatCardHeader>;

export default meta;
type Story = StoryObj<typeof ChatCardHeader>;

export const Default: Story = {
  render: () => (
    <div className="max-w-lg rounded-control border border-border bg-card p-4">
      <ChatCardHeader title="Reconciliation scope" description="Q3 FY26 · pick customers" />
    </div>
  ),
};
