import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AgentChatTitle } from './ChatTitle';

const meta = {
  title: 'Chat session/Molecules/ChatTitle',
  component: AgentChatTitle,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AgentChatTitle>;

export default meta;
type Story = StoryObj<typeof AgentChatTitle>;

export const Default: Story = {
  args: { title: 'Finance review', onRename: fn() },
};
