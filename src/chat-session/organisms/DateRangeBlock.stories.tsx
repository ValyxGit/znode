import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { DateRangeBlock } from '@/chat-session/organisms/blocks';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Organisms/DateRangeBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **dateRange**. Prefer this block over atom-paired `DateField` for reconciliation periods (presets, custom range, Other).',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PresetsAndCustom: Story = {
  name: 'Presets + custom range',
  render: () => (
    <StoryCardDecorator header={{ title: 'Select period' }}>
      <QuestionFrame className="max-w-xl">
        <DateRangeBlock onConfirm={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
