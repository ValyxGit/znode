import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { FileSourcePicker } from './FileSourcePicker';

const meta = {
  title: 'Chat session/Organisms/FileSourcePicker',
  component: FileSourcePicker,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **fileAndSource**. Multi-slot file picker with terminal `onAnswer` when upload is complete.',
      },
    },
  },
} satisfies Meta<typeof FileSourcePicker>;

export default meta;
type Story = StoryObj<typeof FileSourcePicker>;

export const Empty: Story = {
  args: {
    title: 'Upload statement',
    slots: [{ id: 'stmt', label: 'Bank statement CSV' }],
    activeSlotId: 'stmt',
    onSelectFiles: fn(),
    onAnswer: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-lg p-6">
        <Story />
      </div>
    ),
  ],
};
