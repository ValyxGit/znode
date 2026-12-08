import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/primitives/button';
import { BlockPrompt } from './BlockPrompt';

const meta = {
  title: 'Chat session/Molecules/BlockPrompt',
  component: BlockPrompt,
  tags: ['autodocs'],
} satisfies Meta<typeof BlockPrompt>;

export default meta;
type Story = StoryObj<typeof BlockPrompt>;

export const Default: Story = {
  args: {
    title: 'Reporting period',
    children: (
      <>
        <p className="text-p-sm text-muted-foreground">Choose a preset or enter a custom range.</p>
        <div className="flex justify-end">
          <Button type="button" variant="primary">
            Continue
          </Button>
        </div>
      </>
    ),
  },
};
