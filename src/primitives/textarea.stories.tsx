import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './textarea';

const meta = {
  title: 'Molecules/Chat session/Atoms/textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: {
    placeholder: 'Ask a follow-up about this reconciliation…',
    rows: 3,
    'aria-label': 'Message',
  },
  argTypes: {
    placeholder: { control: 'text' },
    rows: { control: { type: 'number', min: 1, max: 12 } },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Playground: Story = {};
export const Compact: Story = {
  args: { rows: 1, placeholder: 'Message Valyx', className: 'min-h-12' },
};
