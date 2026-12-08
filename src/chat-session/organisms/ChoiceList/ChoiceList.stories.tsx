import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

import { ChoiceList } from './ChoiceList';

const meta = {
  title: 'Chat session/Organisms/ChoiceList',
  component: ChoiceList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **singleSelectList**. LLM emits `ChoiceList` with `options` (presets, expandable panels, other).',
      },
    },
  },
} satisfies Meta<typeof ChoiceList>;

export default meta;
type Story = StoryObj<typeof ChoiceList>;

const periodOptions = [
  { kind: 'preset' as const, id: 'q3', label: 'July–September 2026', value: 'July–September 2026' },
  {
    kind: 'expandable' as const,
    id: 'custom',
    label: 'Choose dates',
    panel: 'dateRange' as const,
    dateRange: { initialStart: '2026-07-01', initialEnd: '2026-09-30' },
  },
];

export const PeriodChoice: Story = {
  args: {
    title: 'Which period should we use?',
    options: periodOptions,
    other: { label: 'Other answer' },
    onAnswer: fn(),
  },
};

export const PeriodChoiceInCard: Story = {
  name: 'Period choice in card',
  render: () => (
    <StoryCardDecorator header={{ title: 'Reporting period' }}>
      <QuestionFrame>
        <ChoiceList
          title="Which period should we use?"
          options={periodOptions}
          other={{ label: 'Other answer' }}
          onAnswer={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const UploadMethod: Story = {
  name: 'Upload method',
  render: () => (
    <StoryCardDecorator header={{ title: 'Statements' }}>
      <QuestionFrame>
        <ChoiceList
          title="How should we import the data?"
          options={[
            { kind: 'preset', id: 'portal', label: 'Connect portal', value: 'portal' },
            { kind: 'preset', id: 'upload', label: 'Upload files', value: 'upload' },
          ]}
          onAnswer={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
