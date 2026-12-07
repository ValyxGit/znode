import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from '../Input';

describe('Input', () => {
  it('renders', () => {
    render(<Input aria-label="Name" defaultValue="Acme" />);
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Acme');
  });
});
