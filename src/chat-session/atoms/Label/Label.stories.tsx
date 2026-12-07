import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label } from './Label';
import { Input } from '@/chat-session/atoms/Input';

const meta: Meta<typeof Label> = { title: 'Chat session/Atoms/label', component: Label };
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {
  render: () => (
    <div className="grid max-w-xs gap-2">
      <Label htmlFor="atom-label">Customer TAN</Label>
      <Input id="atom-label" placeholder="AAAA12345A" />
    </div>
  ),
};
