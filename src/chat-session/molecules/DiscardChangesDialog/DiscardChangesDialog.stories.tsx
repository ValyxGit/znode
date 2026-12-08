import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DiscardChangesDialog } from './DiscardChangesDialog';

const meta = {
  title: 'Chat session/Molecules/DiscardChangesDialog',
  component: DiscardChangesDialog,
  tags: ['autodocs'],
} satisfies Meta<typeof DiscardChangesDialog>;

export default meta;
type Story = StoryObj<typeof DiscardChangesDialog>;

export const Open: Story = {
  args: { open: true, onDiscard: fn(), onCancel: fn() },
};
