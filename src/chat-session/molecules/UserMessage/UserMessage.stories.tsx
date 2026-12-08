import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgentUserMessage } from './UserMessage';

const meta = {
  title: 'Chat session/Molecules/UserMessage',
  component: AgentUserMessage,
  tags: ['autodocs'],
} satisfies Meta<typeof AgentUserMessage>;

export default meta;
type Story = StoryObj<typeof AgentUserMessage>;

export const Default: Story = {
  args: { children: 'Use last quarter for this period.' },
};
