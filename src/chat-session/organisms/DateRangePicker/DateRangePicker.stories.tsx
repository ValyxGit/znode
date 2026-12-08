import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

import { DateRangePicker } from './DateRangePicker';

const presets = [
  { id: 'last-month', label: 'Last month', start: '2026-10-01', end: '2026-10-31' },
  { id: 'last-quarter', label: 'Last quarter', start: '2026-07-01', end: '2026-09-30' },
];

const meta = {
  title: 'Chat session/Organisms/DateRangePicker',
  component: DateRangePicker,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pattern **dateRange**. Presets, custom range, and optional Other callback.',
      },
    },
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof DateRangePicker>;

export const PresetsAndCustom: Story = {
  name: 'Presets + custom range',
  args: {
    title: 'Reporting period',
    presets,
    onAnswer: fn(),
    onOther: fn(),
  },
};

export const PresetsInCard: Story = {
  name: 'In card shell',
  render: () => (
    <StoryCardDecorator header={{ title: 'Select period' }}>
      <QuestionFrame className="max-w-xl">
        <DateRangePicker title="Reporting period" presets={presets} onAnswer={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
