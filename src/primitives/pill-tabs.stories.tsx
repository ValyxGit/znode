import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { PillTabs } from './pill-tabs';

const meta: Meta<typeof PillTabs> = {
  title: 'Molecules/Chat session/Atoms/pill-tabs',
  component: PillTabs,
  parameters: {
    docs: {
      description: {
        component: 'Chat turn uses `variant="control"` + `compact`. ',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PillTabs>;

export const ControlCompact: Story = {
  name: 'Control + compact (chat)',
  render: function Render() {
    const [tab, setTab] = useState<'customers' | 'segments'>('customers');
    return (
      <PillTabs
        variant="control"
        compact
        tabs={[
          { id: 'customers', label: 'Customers' },
          { id: 'segments', label: 'Segments' },
        ]}
        activeTab={tab}
        onChange={setTab}
      />
    );
  },
};
