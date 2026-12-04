import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from './input-group';
import { Input } from './input';

const meta: Meta = { title: 'Molecules/Chat session/Atoms/input-group' };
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
