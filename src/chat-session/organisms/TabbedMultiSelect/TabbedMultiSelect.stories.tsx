import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TabbedMultiSelect } from './TabbedMultiSelect';

const meta = {
  title: 'Chat session/Organisms/TabbedMultiSelect',
  component: TabbedMultiSelect,
  tags: ['autodocs'],
} satisfies Meta<typeof TabbedMultiSelect>;

export default meta;
type Story = StoryObj<typeof TabbedMultiSelect>;

export const ItemsAndGroups: Story = {
  args: {
    title: 'Select scope',
    tabs: [
      { id: 'items', label: 'Items' },
      { id: 'groups', label: 'Groups' },
    ],
    items: [
      { id: 'a', label: 'Alpha', description: 'A-1' },
      { id: 'b', label: 'Beta', description: 'B-2' },
    ],
    groups: [{ id: 'g1', label: 'Both', itemIds: ['a', 'b'] }],
    submitVariant: 'inline',
    onAnswer: fn(),
    onOther: fn(),
  },
};
