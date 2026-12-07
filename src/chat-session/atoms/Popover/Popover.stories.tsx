import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/chat-session/atoms/Button';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';

const meta: Meta = { title: 'Chat session/Atoms/popover' };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent className="w-72">
        <p className="text-p-sm">Use popovers for inline filters and contextual tools in chat blocks.</p>
      </PopoverContent>
    </Popover>
  ),
};
