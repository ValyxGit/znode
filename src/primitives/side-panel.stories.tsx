import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from './button';
import { SidePanel } from './side-panel';

const meta: Meta = { title: 'Atoms/Product shell/side-panel' };
export default meta;
type Story = StoryObj;

export const Open: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return (
      <div>
        <Button onClick={() => setOpen(true)}>Open panel</Button>
        <SidePanel
          open={open}
          onClose={() => setOpen(false)}
          title="Evidence"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          }
        >
          <p className="text-p-sm text-muted-foreground">Review column content for large workspaces.</p>
        </SidePanel>
      </div>
    );
  },
};
