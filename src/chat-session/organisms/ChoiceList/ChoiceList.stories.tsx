import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ChoiceList } from './ChoiceList';

const meta = {
  title: 'Chat session/Organisms/ChoiceList',
  component: ChoiceList,
  tags: ['autodocs'],
} satisfies Meta<typeof ChoiceList>;

export default meta;
type Story = StoryObj<typeof ChoiceList>;

export const PeriodChoice: Story = {
  args: {
    title: 'Which period should we use?',
    options: [
      { kind: 'preset', id: 'q3', label: 'July–September 2026', value: 'July–September 2026' },
      {
        kind: 'expandable',
        id: 'custom',
        label: 'Choose dates',
        panel: 'dateRange',
        dateRange: { initialStart: '2026-07-01', initialEnd: '2026-09-30' },
      },
    ],
    other: { label: 'Other answer' },
    onAnswer: fn(),
  },
};
