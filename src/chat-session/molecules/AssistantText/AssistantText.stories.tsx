import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgentAssistantText } from './AssistantText';

const meta = {
  title: 'Chat session/Molecules/AssistantText',
  component: AgentAssistantText,
  tags: ['autodocs'],
} satisfies Meta<typeof AgentAssistantText>;

export default meta;
type Story = StoryObj<typeof AgentAssistantText>;

export const Default: Story = {
  args: { text: 'I can pull statements for July through September if you confirm the period.' },
};
