import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Checkbox } from '../Checkbox';

describe('Checkbox', () => {
  it('renders', () => {
    render(<Checkbox aria-label="Row" defaultChecked />);
    expect(screen.getByRole('checkbox', { name: 'Row' })).toBeChecked();
  });
});
