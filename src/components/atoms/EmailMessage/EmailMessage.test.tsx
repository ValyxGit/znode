import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmailMessage } from './EmailMessage';

describe('EmailMessage', () => {
  it('joins the parts of the sender line that are given', () => {
    render(<EmailMessage subject="Re: INV-1" senderEmail="a@b.example" received="Today" message="Hi" />);
    expect(screen.getByText('a@b.example · Today')).toBeInTheDocument();
  });

  it('keeps the line breaks of the body', () => {
    render(<EmailMessage subject="Re: INV-1" message={'Line one\nLine two'} />);
    expect(screen.getByText(/Line one/)).toHaveClass('whitespace-pre-line');
  });
});
