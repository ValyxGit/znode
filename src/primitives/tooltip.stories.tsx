import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

const meta: Meta = { title: 'Molecules/Chat session/Atoms/tooltip' };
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
