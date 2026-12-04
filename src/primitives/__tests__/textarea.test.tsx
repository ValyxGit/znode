import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Textarea } from '../textarea';

describe('Textarea', () => {
  it('renders', () => {
    render(<Textarea aria-label="Note" defaultValue="Hi" />);
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Hi');
  });
});
