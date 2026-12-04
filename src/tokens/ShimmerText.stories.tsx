import type { Meta, StoryObj } from '@storybook/react-vite';
import { ShimmerText } from './ShimmerText';

const meta = {
  title: 'Molecules/Chat session/Atoms/ShimmerText',
  component: ShimmerText,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { children: 'Reconciling Form 26AS with ledger…' },
  argTypes: { children: { control: 'text' } },
} satisfies Meta<typeof ShimmerText>;

export default meta;
type Story = StoryObj<typeof ShimmerText>;

export const Default: Story = {};
export const Short: Story = { args: { children: 'Thinking…' } };
