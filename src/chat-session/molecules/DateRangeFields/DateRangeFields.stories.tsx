import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangeFields } from './DateRangeFields';

const meta = {
  title: 'Chat session/Molecules/DateRangeFields',
  component: DateRangeFields,
  tags: ['autodocs'],
} satisfies Meta<typeof DateRangeFields>;

export default meta;
type Story = StoryObj<typeof DateRangeFields>;

export const Default: Story = {
  render: function Render() {
    const [range, setRange] = useState({ start: '2026-07-01', end: '2026-09-30' });
    return <DateRangeFields start={range.start} end={range.end} onChange={setRange} />;
  },
};
