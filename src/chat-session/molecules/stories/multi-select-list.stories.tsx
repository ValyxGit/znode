import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { MultiSelectList } from '@/chat-session/atoms/MultiSelectList';

const meta = {
  title: 'Chat session/Molecules/Multi-select list',
  id: 'molecules-chat-session-molecules-multi-select-list',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Atom **`MultiSelectList`** — simple checkbox list without search. Organism **`TabbedMultiSelect`** adds tabs, groups, and card submit.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CheckboxList: Story = {
  name: 'Plain list',
  render: function Render() {
    const [selectedIds, setSelectedIds] = useState<string[]>(['b']);
    return (
      <div className="mx-auto max-w-sm rounded-lg border border-border p-3">
        <MultiSelectList
          aria-label="Options"
          options={[
            { id: 'a', label: 'Alpha' },
            { id: 'b', label: 'Beta' },
            { id: 'c', label: 'Gamma' },
          ]}
          selectedIds={selectedIds}
          onSelectedChange={(ids) => {
            setSelectedIds(ids);
            fn()(ids);
          }}
        />
      </div>
    );
  },
};
