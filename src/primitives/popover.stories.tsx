import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

const meta: Meta = { title: 'Molecules/Chat session/Atoms/popover' };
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
