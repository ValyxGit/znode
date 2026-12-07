import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { DEMO_SEGMENTS } from '@/chat-session/domain';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';
import { STORY_SCOPE_CUSTOMERS } from '@/storybook/scopeCustomerFixtures';

import { CustomerScopeBlock } from './CustomerScopeBlock';

const meta = {
  title: 'Chat session/Organisms/CustomerScopeBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **multiSelectScope**. LLM emits `CustomerScopeBlock` with `submitVariant: "masterCard"` inside `InteractionCardSpec`. Host hydrates `customers` and `segments`.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const InlineSubmit: Story = {
  name: 'Inline submit (legacy)',
  render: () => (
    <StoryCardDecorator header={{ title: 'Reconciliation customers' }}>
      <QuestionFrame>
        <CustomerScopeBlock customers={STORY_SCOPE_CUSTOMERS} onAnswer={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const MasterCardMode: Story = {
  name: 'Master card journal mode',
  render: () => (
    <StoryCardDecorator
      header={{ title: 'Which customers?', description: 'Search or pick a segment' }}
      submitLabel="Continue"
    >
      <QuestionFrame>
        <CustomerScopeBlock
          blockId="story-scope"
          customers={STORY_SCOPE_CUSTOMERS}
          segments={DEMO_SEGMENTS}
          submitVariant="masterCard"
          onAnswer={fn()}
          onOther={fn()}
          onDirtyChange={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const SegmentsTab: Story = {
  name: 'Segments tab',
  render: () => (
    <StoryCardDecorator header={{ title: 'Customer scope' }}>
      <QuestionFrame>
        <CustomerScopeBlock customers={STORY_SCOPE_CUSTOMERS} segments={DEMO_SEGMENTS} onAnswer={fn()} onOther={fn()} />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: /segments/i }));
    await expect(canvas.getByPlaceholderText('Search customer segments')).toBeVisible();
  },
};
