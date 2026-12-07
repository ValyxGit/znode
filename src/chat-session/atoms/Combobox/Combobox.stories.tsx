import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Combobox, SelectCombobox } from './Combobox';
import { Label } from '@/chat-session/atoms/Label';

const SEGMENT_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'new-customers', label: 'New Customers' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'smb', label: 'SMB' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'high-value', label: 'High Value' },
];

const meta = {
  title: 'Chat session/Atoms/combobox',
  component: Combobox,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Multi-value chips (form-side). Uses internal Command primitive — not LLM-emitted. In-thread scope: CustomerScopeBlock.',
      },
    },
  },
  argTypes: {
    placeholder: { control: 'text' },
    searchPlaceholder: { control: 'text' },
    emptyText: { control: 'text' },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof Combobox>;

export const MultiSelectCustomerSegments: Story = {
  name: 'Multi-select (customer segments)',
  render: function Render() {
    const [value, setValue] = useState<string[]>(['enterprise']);
    return (
      <div className="max-w-sm space-y-2">
        <Label className="text-p-sm font-medium text-neutral-700">Customer segments</Label>
        <Combobox
          className="w-full"
          options={SEGMENT_OPTIONS}
          value={value}
          onChange={setValue}
          placeholder="Select segments…"
        />
      </div>
    );
  },
};

export const SelectComboboxSingle: Story = {
  name: 'Single-select (SelectCombobox)',
  render: function Render() {
    const [value, setValue] = useState('enterprise');
    return (
      <div className="max-w-sm space-y-2">
        <Label className="text-p-sm font-medium text-neutral-700">Customer segment</Label>
        <SelectCombobox
          className="w-full"
          options={SEGMENT_OPTIONS}
          value={value}
          onChange={setValue}
          placeholder="Choose a segment…"
        />
      </div>
    );
  },
};

export const Playground: Story = {
  render: function Render() {
    const [value, setValue] = useState<string[]>(['enterprise']);
    return (
      <Combobox
        className="max-w-xs"
        options={SEGMENT_OPTIONS}
        value={value}
        onChange={setValue}
        placeholder="Select segments…"
      />
    );
  },
};
