import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/chat-session/protocol/validateChatProps', () => ({
  validateChatProps: () => undefined,
}));

import { ChoiceList } from '../ChoiceList';

describe('ChoiceList', () => {
  it('renders title and options', () => {
    render(
      <ChoiceList
        title="Pick one"
        options={[{ kind: 'preset', id: 'a', label: 'Alpha', value: 'alpha' }]}
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByText('Pick one')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });
});
