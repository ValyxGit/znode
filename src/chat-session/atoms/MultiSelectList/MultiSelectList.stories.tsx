import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { MultiSelectList } from './MultiSelectList';

const sampleOptions = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma' },
];

const meta = {
  title: 'Chat session/Atoms/multi-select-list',
  component: MultiSelectList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Flat checkbox list (no search). Prefer **Organisms → TabbedMultiSelect** for in-thread scope with tabs and master-card submit.',
      },
    },
  },
} satisfies Meta<typeof MultiSelectList>;

export default meta;
type Story = StoryObj<typeof MultiSelectList>;

export const Playground: Story = {
  render: function Render() {
    const [selectedIds, setSelectedIds] = useState<string[]>(['b']);
    const onSelectedChange = fn((ids: string[]) => setSelectedIds(ids));
    return (
      <div className="mx-auto max-w-sm rounded-lg border border-border p-3">
        <MultiSelectList
          aria-label="Options"
          options={sampleOptions}
          selectedIds={selectedIds}
          onSelectedChange={onSelectedChange}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const alpha = canvas.getByText('Alpha');
    await userEvent.click(alpha);
    await expect(alpha).toBeTruthy();
  },
};

export const EmptySelection: Story = {
  render: function Render() {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    return (
      <div className="mx-auto max-w-sm rounded-lg border border-border p-3">
        <MultiSelectList
          aria-label="Options"
          options={sampleOptions}
          selectedIds={selectedIds}
          onSelectedChange={setSelectedIds}
        />
      </div>
    );
  },
};
