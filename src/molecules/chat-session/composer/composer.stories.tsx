import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgentPromptUploadMenu } from './PromptAttachments';

const meta = {
  title: 'Molecules/Chat session/Parts/Composer',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const UploadMenu: Story = {
  name: 'Upload menu',
  render: () => <AgentPromptUploadMenu disabled={false} onUpload={() => undefined} />,
};
