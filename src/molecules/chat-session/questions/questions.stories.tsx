import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuestionFrame } from './QuestionFrame';
import { ChoiceOptionRow } from './ChoiceOptionRow';
import { DateRangeQuestion } from './DateRangeQuestion';
import { TdsQuestionChoices as ChoiceQuestion } from './ChoiceQuestion';
import type { TdsScope } from '@/features/workflows/tds';

const meta = {
  title: 'Molecules/Chat session/Parts/Questions',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const QuestionFrameDemo: Story = {
  name: 'Question frame',
  render: () => (
    <QuestionFrame className="max-w-lg border border-border p-4 shadow-card">
      <p className="text-p-sm">Guided question content scrolls inside this focusable region.</p>
    </QuestionFrame>
  ),
};

export const ChoiceOptionRows: Story = {
  name: 'Choice option rows',
  render: () => (
    <div className="max-w-md space-y-1">
      <ChoiceOptionRow shortcut={1} label="July–September 2026" onSelect={() => undefined} />
      <ChoiceOptionRow shortcut={2} label="Financial year to date" onSelect={() => undefined} />
      <ChoiceOptionRow shortcut={3} label="Choose dates" onSelect={() => undefined} expanded />
    </div>
  ),
};

export const ChoiceQuestionPeriod: Story = {
  name: 'Choice question (period)',
  render: () => (
    <QuestionFrame>
      <ChoiceQuestion
        question="period"
        title="Which period should I reconcile?"
        scope={
          {
            start: '2026-07-01',
            end: '2026-09-30',
            customerIds: [] as string[],
          } satisfies TdsScope
        }
        onChoose={() => undefined}
      />
    </QuestionFrame>
  ),
};

export const DateRangeQuestionDemo: Story = {
  name: 'Date range question',
  render: () => (
    <QuestionFrame>
      <DateRangeQuestion onConfirm={() => undefined} />
    </QuestionFrame>
  ),
};
