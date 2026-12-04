import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentAssistantText } from '../messages/AssistantText';
import { AgentUserMessage } from '../messages/UserMessage';

describe('chat-session messages', () => {
  it('renders AgentUserMessage', () => {
    render(<AgentUserMessage>Hello</AgentUserMessage>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders AgentAssistantText', () => {
    render(<AgentAssistantText text="Reply" />);
    expect(screen.getByText('Reply')).toBeInTheDocument();
  });
});
