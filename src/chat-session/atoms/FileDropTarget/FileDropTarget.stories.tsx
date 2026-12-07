import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FileDropTargetLabel, reconciliationFileTarget } from './FileDropTarget';

const meta = {
  title: 'Chat session/Atoms/File drop target',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Label: Story = {
  name: 'File drop label',
  render: () => (
    <button type="button" className={`${reconciliationFileTarget} max-w-md px-3 py-2`} onClick={fn()}>
      <FileDropTargetLabel description="CSV or PDF">Upload Form 26AS</FileDropTargetLabel>
    </button>
  ),
};
