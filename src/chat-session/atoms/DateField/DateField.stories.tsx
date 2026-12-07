import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Label } from '@/chat-session/atoms/Label';

import { DateField } from './DateField';

const meta = {
  title: 'Chat session/Atoms/DateField',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'LLM atom for custom dates in **atoms-only** flows. For reconciliation periods prefer **`DateRangeBlock`** or **`ChoiceBlock`** (`question: "period"`) under **Organisms**.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SingleDate: Story = {
  name: 'Single date',
  render: function Render() {
    const [value, setValue] = useState('2025-07-01');
    return <DateField id="story-date" value={value} onChange={setValue} className="max-w-xs" />;
  },
};

export const RangePair: Story = {
  name: 'Range pair (atoms fallback)',
  render: function Render() {
    const [start, setStart] = useState('2025-07-01');
    const [end, setEnd] = useState('2025-09-30');
    return (
      <div className="flex max-w-md flex-col gap-3">
        <div className="space-y-1">
          <Label htmlFor="range-start">Start</Label>
          <DateField id="range-start" value={start} onChange={setStart} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="range-end">End</Label>
          <DateField id="range-end" value={end} onChange={setEnd} min={start} />
        </div>
      </div>
    );
  },
};

export const MinMax: Story = {
  name: 'Min / max bounds',
  render: function Render() {
    const [value, setValue] = useState('2026-04-01');
    return (
      <DateField
        id="bounded"
        value={value}
        onChange={setValue}
        min="2026-04-01"
        max="2026-06-30"
        className="max-w-xs"
      />
    );
  },
};

export const DatetimeLocal: Story = {
  name: 'Datetime local',
  render: function Render() {
    const [value, setValue] = useState('2026-04-15T09:00');
    return <DateField id="dt" type="datetime-local" value={value} onChange={setValue} className="max-w-xs" />;
  },
};
