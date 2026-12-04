import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from './separator';

const meta: Meta<typeof Separator> = { title: 'Molecules/Chat session/Atoms/separator', component: Separator };
export default meta;
type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = { render: () => <Separator className="my-4 max-w-sm" /> };
export const Vertical: Story = {
  render: () => (
    <div className="flex h-10 items-center gap-4">
      <span className="text-p-sm">Chat</span>
      <Separator orientation="vertical" />
      <span className="text-p-sm">Review</span>
    </div>
  ),
};
