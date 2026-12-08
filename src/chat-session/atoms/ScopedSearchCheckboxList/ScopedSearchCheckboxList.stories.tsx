import { useId, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Checkbox } from '@/chat-session/atoms/Checkbox';

import { ScopedSearchCheckboxList } from './ScopedSearchCheckboxList';

const sampleOptions = [
  { id: 'a', label: 'Alpha Corp' },
  { id: 'b', label: 'Beta LLC' },
  { id: 'c', label: 'Gamma Partners' },
];

const meta = {
  title: 'Chat session/Atoms/scoped-search-checkbox-list',
  component: ScopedSearchCheckboxList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Search + checkbox list primitive. **Do not emit in InteractionCard JSON** — use **Organisms → TabbedMultiSelect**. Listed for host composition and docs parity.',
      },
    },
  },
} satisfies Meta<typeof ScopedSearchCheckboxList>;

export default meta;
type Story = StoryObj<typeof ScopedSearchCheckboxList>;

export const Default: Story = {
  render: function Render() {
    const [searchValue, setSearchValue] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>(['b']);
    const onSearchChange = fn((value: string) => setSearchValue(value));
    const onSelectedChange = fn((ids: string[]) => setSelectedIds(ids));
    const filtered = sampleOptions.filter((o) => o.label.toLowerCase().includes(searchValue.trim().toLowerCase()));
    return (
      <div className="mx-auto max-w-md rounded-lg border border-border p-3">
        <ScopedSearchCheckboxList
          searchValue={searchValue}
          searchPlaceholder="Filter customers…"
          options={filtered}
          selectedIds={selectedIds}
          onSearchChange={onSearchChange}
          onSelectedChange={onSelectedChange}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox'), 'alp');
    await expect(canvas.getByText('Alpha Corp')).toBeInTheDocument();
  },
};

export const WithSelectAllRow: Story = {
  render: function Render() {
    const allId = useId();
    const [searchValue, setSearchValue] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [all, setAll] = useState(false);
    return (
      <div className="mx-auto max-w-md rounded-lg border border-border p-3">
        <ScopedSearchCheckboxList
          searchValue={searchValue}
          options={sampleOptions}
          selectedIds={all ? [] : selectedIds}
          onSearchChange={setSearchValue}
          onSelectedChange={setSelectedIds}
          allRow={
            <label htmlFor={allId} className="flex min-h-9 cursor-pointer items-center gap-2 px-2 text-p-sm">
              <Checkbox id={allId} checked={all} onChange={(e) => setAll(e.currentTarget.checked)} />
              Select all
            </label>
          }
        />
      </div>
    );
  },
};

export const EmptyMessage: Story = {
  render: function Render() {
    const [searchValue, setSearchValue] = useState('zzz');
    return (
      <div className="mx-auto max-w-md rounded-lg border border-border p-3">
        <ScopedSearchCheckboxList
          searchValue={searchValue}
          options={[]}
          selectedIds={[]}
          emptyMessage="No matches."
          onSearchChange={setSearchValue}
          onSelectedChange={() => {}}
        />
      </div>
    );
  },
};
