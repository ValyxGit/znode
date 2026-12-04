import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './sheet';

const meta: Meta = { title: 'Atoms/Product shell/sheet' };
export default meta;
type Story = StoryObj;

export const SidePanel: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Open sheet</Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-md">
        <SheetTitle>Portal connection</SheetTitle>
        <p className="mt-4 text-p-sm text-muted-foreground">
          Side panels for evidence and portal previews in live chat.
        </p>
      </SheetContent>
    </Sheet>
  ),
};
