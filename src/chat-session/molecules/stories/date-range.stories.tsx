import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { DateRangeQuestion } from '@/chat-session/molecules/TurnControls';

const meta = {
  title: 'Chat session/Molecules/Date range',
  id: 'molecules-chat-session-molecules-date-range',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Dashboard parity molecule (`DateRangeQuestion`) — **not** emitted in JSON. LLM uses **`DateRangeBlock`** or **`ChoiceBlock`** — see **Organisms**.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const DashboardDateRangeQuestion: Story = {
  name: 'Dashboard: date range question',
  render: () => (
    <div className="mx-auto max-w-lg">
      <DateRangeQuestion onConfirm={fn()} onOther={fn()} />
    </div>
  ),
};
