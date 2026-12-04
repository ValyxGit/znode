import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { DateField } from './date-field';

const meta: Meta = { title: 'Molecules/Chat session/Atoms/date-field' };
export default meta;
type Story = StoryObj;

export const RangeStart: Story = {
  render: function Render() {
    const [value, setValue] = useState('2025-07-01');
    return <DateField id="range-start" value={value} onChange={setValue} className="max-w-xs" />;
  },
};
