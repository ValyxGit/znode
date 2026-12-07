import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/chat-session/atoms/Button';
import { ButtonGroup } from './ButtonGroup';

const meta: Meta = { title: 'Chat session/Atoms/button-group' };
export default meta;
type Story = StoryObj;

export const QuickReplies: Story = {
  render: () => (
    <ButtonGroup aria-label="Quick replies">
      <Button size="sm" variant="secondary">
        Yes, proceed
      </Button>
      <Button size="sm" variant="ghost">
        Use last quarter
      </Button>
      <Button size="sm" variant="ghost">
        Pick other dates
      </Button>
    </ButtonGroup>
  ),
};
