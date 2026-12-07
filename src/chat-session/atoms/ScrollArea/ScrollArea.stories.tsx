import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollArea } from './ScrollArea';

const meta: Meta = { title: 'Chat session/Atoms/scroll-area' };
export default meta;
type Story = StoryObj;

export const Transcript: Story = {
  render: () => (
    <ScrollArea className="h-40 w-full max-w-md rounded-card border border-border p-3">
      <ul className="space-y-3 text-p-sm">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i}>Transcript line {i + 1}</li>
        ))}
      </ul>
    </ScrollArea>
  ),
};
