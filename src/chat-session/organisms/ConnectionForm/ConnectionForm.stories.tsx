import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ConnectionForm } from './ConnectionForm';

const meta = {
  title: 'Chat session/Organisms/ConnectionForm',
  component: ConnectionForm,
  tags: ['autodocs'],
} satisfies Meta<typeof ConnectionForm>;

export default meta;
type Story = StoryObj<typeof ConnectionForm>;

export const ConnectOrUpload: Story = {
  args: {
    period: 'Q3 FY26',
    onAnswer: fn(),
    onUpload: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-lg p-6">
        <Story />
      </div>
    ),
  ],
};
