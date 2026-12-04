import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MultiSelectList } from './MultiSelectList';

const meta = {
  title: 'Molecules/Chat session/Parts/Selection',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Low-level checkbox list only. Dashboard multi-select lives on **Thread → TDS — scope customers** (`CustomerQuestion`). Form chips use **Atoms / Combobox**.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CheckboxListHelper: Story = {
  name: 'Checkbox list (implementation)',
  render: function Render() {
    const [ids, setIds] = useState(['a', 'c']);
    return (
      <MultiSelectList
        aria-label="Customers"
        className="max-w-sm rounded-card border border-border bg-card p-3 shadow-card"
        selectedIds={ids}
        onChange={setIds}
        options={[
          { id: 'a', label: 'Apex Industries' },
          { id: 'b', label: 'Northstar Trading' },
          { id: 'c', label: 'Globex Corp' },
        ]}
      />
    );
  },
};
