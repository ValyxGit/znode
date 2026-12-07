import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import type { TdsScope } from '@/chat-session/domain';
import { ChoiceBlock } from '@/chat-session/organisms/blocks';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const q3Scope: TdsScope = {
  start: '2026-07-01',
  end: '2026-09-30',
  customerIds: [],
};

const meta = {
  title: 'Chat session/Organisms/ChoiceBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **singleSelectList** (TDS templates). LLM sets `question`, `title`, optional `scope`. Not for multi-customer scope — use `CustomerScopeBlock`.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PeriodQuestion: Story = {
  name: 'Period (guided)',
  render: () => (
    <StoryCardDecorator header={{ title: 'Reporting period' }}>
      <QuestionFrame>
        <ChoiceBlock question="period" title="Which period should I reconcile?" scope={q3Scope} onChoose={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const SourceQuestion: Story = {
  name: 'Source',
  render: () => (
    <StoryCardDecorator header={{ title: 'Data source' }}>
      <QuestionFrame>
        <ChoiceBlock question="source" title="How should I fetch Form 26AS?" scope={q3Scope} onChoose={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const UploadQuestion: Story = {
  name: 'Upload method',
  render: () => (
    <StoryCardDecorator header={{ title: 'Statements' }}>
      <QuestionFrame>
        <ChoiceBlock question="upload" title="How do you want to provide TDS data?" scope={q3Scope} onChoose={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
