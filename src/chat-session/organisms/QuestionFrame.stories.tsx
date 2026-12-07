import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { DateRangeBlock } from '@/chat-session/organisms/blocks';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Organisms/QuestionFrame',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Optional wrapper block. LLM may set `label` for the guided region; child block emits user events.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WrapsChildBlock: Story = {
  name: 'Wrapper around DateRangeBlock',
  render: () => (
    <StoryCardDecorator header={{ title: 'Period' }}>
      <QuestionFrame label="Reconciliation input">
        <DateRangeBlock onConfirm={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
