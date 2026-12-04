import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toggle } from './toggle';

const meta = {
  title: 'Atoms/Chat/_reference/toggle',
  component: Toggle,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { children: 'Compare ledger', defaultPressed: false },
  argTypes: {
    defaultPressed: { control: 'boolean' },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof Toggle>;

export const Playground: Story = {};
export const Pressed: Story = { args: { defaultPressed: true } };
