import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { DateRangePicker } from '@/chat-session/organisms/DateRangePicker';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const presets = [
  { id: 'last-month', label: 'Last month', start: '2026-10-01', end: '2026-10-31' },
  { id: 'last-quarter', label: 'Last quarter', start: '2026-07-01', end: '2026-09-30' },
];

const meta = {
  title: 'Chat session/Molecules/Date range',
  id: 'molecules-chat-session-molecules-date-range',
  component: DateRangePicker,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **dateRange**. Prefer **`DateRangePicker`** over atom-paired `DateField` for guided periods (presets, custom range, Other).',
      },
    },
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof DateRangePicker>;

export const PresetsAndCustom: Story = {
  name: 'Presets and custom range',
  args: {
    title: 'Reporting period',
    presets,
    onAnswer: fn(),
    onOther: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-lg">
        <Story />
      </div>
    ),
  ],
};

export const PresetsInCard: Story = {
  name: 'Presets in card',
  render: () => (
    <StoryCardDecorator header={{ title: 'Select period' }}>
      <QuestionFrame className="max-w-xl">
        <DateRangePicker title="Reporting period" presets={presets} onAnswer={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
