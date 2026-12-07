import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/chat-session/atoms/Button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './Tooltip';

const meta: Meta = { title: 'Chat session/Atoms/tooltip' };
export default meta;
type Story = StoryObj;

export const OnIconButton: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon-sm" variant="ghost" aria-label="Filter status">
            …
          </Button>
        </TooltipTrigger>
        <TooltipContent>Filter reconciliation status</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};
