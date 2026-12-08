import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';
import { STORY_TABBED_GROUPS, STORY_TABBED_ITEMS, STORY_TABBED_TABS } from '@/storybook/tabbedMultiSelectFixtures';

import { TabbedMultiSelect } from './TabbedMultiSelect';

const meta = {
  title: 'Chat session/Organisms/TabbedMultiSelect',
  component: TabbedMultiSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **multiSelectScope** / **tabbedMultiSelect**. LLM emits `TabbedMultiSelect` with `items`, optional `groups`, and `submitVariant: "masterCard"` inside `InteractionCardSpec`.',
      },
    },
  },
} satisfies Meta<typeof TabbedMultiSelect>;

export default meta;
type Story = StoryObj<typeof TabbedMultiSelect>;

export const ItemsAndGroups: Story = {
  args: {
    title: 'Select scope',
    tabs: [...STORY_TABBED_TABS],
    items: STORY_TABBED_ITEMS,
    groups: STORY_TABBED_GROUPS,
    submitVariant: 'inline',
    onAnswer: fn(),
    onOther: fn(),
  },
};

export const InlineSubmit: Story = {
  name: 'Inline submit',
  render: () => (
    <StoryCardDecorator header={{ title: 'Scope customers' }}>
      <QuestionFrame>
        <TabbedMultiSelect
          tabs={[...STORY_TABBED_TABS]}
          items={STORY_TABBED_ITEMS}
          groups={STORY_TABBED_GROUPS}
          submitVariant="inline"
          onAnswer={fn()}
          onOther={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const MasterCardJournalMode: Story = {
  name: 'Master card journal mode',
  render: () => (
    <StoryCardDecorator
      header={{ title: 'Which customers?', description: 'Search or pick a group' }}
      submitLabel="Continue"
    >
      <QuestionFrame>
        <TabbedMultiSelect
          blockId="story-scope"
          tabs={[...STORY_TABBED_TABS]}
          items={STORY_TABBED_ITEMS}
          groups={STORY_TABBED_GROUPS}
          submitVariant="masterCard"
          searchPlaceholder="Search customers"
          onAnswer={fn()}
          onOther={fn()}
          onDirtyChange={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};

export const GroupsTab: Story = {
  name: 'Groups tab',
  render: () => (
    <StoryCardDecorator header={{ title: 'Customer scope' }}>
      <QuestionFrame>
        <TabbedMultiSelect
          tabs={[...STORY_TABBED_TABS]}
          items={STORY_TABBED_ITEMS}
          groups={STORY_TABBED_GROUPS}
          submitVariant="inline"
          searchPlaceholder="Search groups"
          onAnswer={fn()}
          onOther={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: /groups/i }));
    await expect(canvas.getByPlaceholderText('Search groups')).toBeVisible();
  },
};
