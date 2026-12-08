import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatCardSurface, agentChatCard, chatCardPadded } from './ChatCardSurface';

const meta = {
  title: 'Chat session/Atoms/ChatCardSurface',
  component: ChatCardSurface,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: {
    'aria-label': 'Chat surface',
    children: 'In-thread content',
    density: 'default',
  },
  argTypes: {
    density: { control: 'select', options: ['default', 'padded'] },
    as: { control: 'select', options: ['div', 'section', 'article'] },
  },
} satisfies Meta<typeof ChatCardSurface>;

export default meta;
type Story = StoryObj<typeof ChatCardSurface>;

export const Default: Story = {};
export const Padded: Story = {
  args: { density: 'padded', children: 'Padded TDS-style block' },
};
export const WithUtilityClass: Story = {
  args: {
    className: agentChatCard,
    density: 'default',
    children: 'agentChatCard utility class',
  },
};
export const PaddedStack: Story = {
  render: (args) => (
    <ChatCardSurface {...args} className={chatCardPadded} density="padded">
      <p className="text-p-sm font-medium">Ledger comparison</p>
      <p className="text-p-sm text-muted-foreground">Q3 FY26</p>
    </ChatCardSurface>
  ),
};
