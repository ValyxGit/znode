import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from './InputGroup';
import { Input } from '@/chat-session/atoms/Input';

const meta: Meta = { title: 'Chat session/Atoms/input-group' };
export default meta;
type Story = StoryObj;

export const WithPrefix: Story = {
  render: () => (
    <InputGroup className="max-w-xs rounded-control border border-input px-2">
      <InputGroupAddon>
        <InputGroupText>INR</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder="Amount" aria-label="Amount" />
    </InputGroup>
  ),
};

export const ComposedWithInput: Story = {
  render: () => (
    <div className="max-w-xs">
      <Input placeholder="Uses standalone Input atom" />
    </div>
  ),
};
