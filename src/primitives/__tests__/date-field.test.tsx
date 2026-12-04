import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DateField } from '../date-field';

describe('DateField', () => {
  it('renders', () => {
    render(<DateField value="2026-01-01" onChange={() => {}} ariaLabel="Date" />);
    expect(screen.getByLabelText('Date')).toBeInTheDocument();
  });
});
