import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { ActivityDetails } from '@/chat-session/molecules/ActivityDetails';
const meta = {
  title: 'Chat session/Molecules/Display and details',
  id: 'molecules-chat-session-molecules-display-and-details',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Supporting molecules: **`QuestionFrame`** wraps block content in the card; **`ActivityDetails`** grids status in portal flows.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const QuestionFrameDemo: Story = {
  name: 'Question frame',
  render: () => (
    <QuestionFrame className="max-w-lg border border-border p-4 shadow-card">
      <p className="text-p-sm">Scrollable focus region wrapping block content inside the master card.</p>
    </QuestionFrame>
  ),
};

export const ActivityDetailsGrid: Story = {
  name: 'Activity details (portal)',
  render: () => (
    <ActivityDetails
      rows={[
        ['Portal', 'Income Tax'],
        ['Status', 'Signed in'],
        ['Period', 'Q3 FY26'],
      ]}
    />
  ),
};
