import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DateRangePicker } from '@/chat-session/organisms/DateRangePicker';
import { QuestionFrame } from '@/chat-session/organisms/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Organisms/QuestionFrame',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WrapsChildBlock: Story = {
  name: 'Wrapper around DateRangePicker',
  render: () => (
    <StoryCardDecorator header={{ title: 'Period' }}>
      <QuestionFrame label="Guided input">
        <DateRangePicker
          title="Choose dates"
          presets={[{ id: 'q1', label: 'Q1', start: '2026-01-01', end: '2026-03-31' }]}
          onAnswer={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
