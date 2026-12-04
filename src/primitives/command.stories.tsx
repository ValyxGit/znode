import type { Meta, StoryObj } from '@storybook/react-vite';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command';

const meta: Meta = { title: 'Atoms/Product shell/command' };
export default meta;
type Story = StoryObj;

export const Palette: Story = {
  render: () => (
    <Command className="max-w-sm rounded-card border shadow-card">
      <CommandInput placeholder="Search actions…" />
      <CommandList>
        <CommandEmpty>No matches.</CommandEmpty>
        <CommandGroup heading="Chat">
          <CommandItem>Rename session</CommandItem>
          <CommandItem>Export transcript</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};
