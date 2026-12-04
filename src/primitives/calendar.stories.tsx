import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from './calendar';

const meta: Meta<typeof Calendar> = { title: 'Atoms/Product shell/calendar', component: Calendar };
export default meta;
type Story = StoryObj<typeof Calendar>;

export const Single: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<Date | undefined>(new Date());
    return <Calendar mode="single" selected={selected} onSelect={setSelected} />;
  },
};

export const Range: Story = {
  render: function Render() {
    const [range, setRange] = useState<DateRange | undefined>();
    return <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />;
  },
};
