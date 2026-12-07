import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileUploadBlock } from '@/chat-session/organisms/blocks';
import { QuestionFrame } from '@/chat-session/molecules/QuestionFrame';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';
import { useTdsUploadStoryState } from '@/storybook/useTdsUploadStoryState';

const meta = {
  title: 'Chat session/Organisms/FileUploadBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pattern **fileAndSource**. LLM may set `period` label; host owns upload handlers and file state.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function FileUploadStoryView({ preset }: { preset?: 'empty' | 'staged' | 'error' | 'uploading' }) {
  const upload = useTdsUploadStoryState(preset);
  return (
    <StoryCardDecorator header={{ title: 'Attach statements' }}>
      <QuestionFrame>
        <FileUploadBlock period="Q3 FY26" {...upload} />
      </QuestionFrame>
    </StoryCardDecorator>
  );
}

export const Empty: Story = {
  name: 'Pick upload method',
  render: () => <FileUploadStoryView />,
};

export const Staged: Story = {
  name: 'Staged file',
  render: () => <FileUploadStoryView preset="staged" />,
};

export const Error: Story = {
  name: 'Parse error',
  render: () => <FileUploadStoryView preset="error" />,
};

export const UploadInProgress: Story = {
  name: 'Upload in progress',
  render: () => <FileUploadStoryView preset="uploading" />,
};
