import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActivityDetails } from './ActivityDetails';

const meta = {
  title: 'Molecules/Chat session/Parts/Details',
  component: ActivityDetails,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ActivityDetails>;

export default meta;
type Story = StoryObj<typeof ActivityDetails>;

export const ActivityDetailsGrid: Story = {
  name: 'Activity details',
  args: {
    rows: [
      ['Portal', 'Income Tax'],
      ['Status', 'Signed in'],
      ['Period', 'Q3 FY26'],
    ],
  },
};
