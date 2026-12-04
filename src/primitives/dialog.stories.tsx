import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './dialog';

const meta = {
  title: 'Molecules/Chat session/Atoms/dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Compose with DialogTrigger, DialogContent, DialogTitle, and DialogDescription.',
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename conversation</DialogTitle>
        <DialogDescription>Enter a new title for this chat session.</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
};
