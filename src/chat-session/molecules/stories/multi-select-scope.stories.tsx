import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { TabbedMultiSelect } from '@/chat-session/organisms/TabbedMultiSelect';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';
import { STORY_TABBED_GROUPS, STORY_TABBED_ITEMS, STORY_TABBED_TABS } from '@/storybook/tabbedMultiSelectFixtures';

const meta = {
  title: 'Chat session/Molecules/Multi-select scope',
  id: 'molecules-chat-session-molecules-multi-select-scope',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **multiSelectScope**. Prefer **`TabbedMultiSelect`** (organism) over pairing `ScopedSearchCheckboxList` + `PillTabs` by hand. Host hydrates `items` and `groups`.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const MasterCardInThread: Story = {
  name: 'Master card (thread)',
  render: () => (
    <StoryCardDecorator header={{ title: 'Select customers' }} submitLabel="Continue">
      <QuestionFrame>
        <TabbedMultiSelect
          tabs={[...STORY_TABBED_TABS]}
          items={STORY_TABBED_ITEMS}
          groups={STORY_TABBED_GROUPS}
          submitVariant="masterCard"
          onAnswer={fn()}
          onOther={fn()}
          onDirtyChange={fn()}
        />
      </QuestionFrame>
    </StoryCardDecorator>
  ),
};
