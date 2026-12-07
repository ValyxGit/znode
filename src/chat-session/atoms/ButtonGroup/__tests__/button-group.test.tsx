import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '@/chat-session/atoms/Button';
import { ButtonGroup } from '../ButtonGroup';

describe('ButtonGroup', () => {
  it('renders', () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();
  });
});
