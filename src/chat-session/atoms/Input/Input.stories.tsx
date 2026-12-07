import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';
import { Label } from '@/chat-session/atoms/Label';

const meta = {
  title: 'Chat session/Atoms/input',
  component: Input,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { placeholder: 'Search customers…', 'aria-label': 'Search' },
  argTypes: {
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    value: { control: 'text' },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof Input>;

export const Playground: Story = {};
export const Disabled: Story = {
  args: { disabled: true, placeholder: 'Read only', value: 'Acme Corp' },
};
export const WithLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid max-w-sm gap-2">
      <Label htmlFor="chat-filter">Filter</Label>
      <Input id="chat-filter" placeholder="TAN or customer name" />
    </div>
  ),
};
