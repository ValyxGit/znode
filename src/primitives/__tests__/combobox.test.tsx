import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Combobox } from '../combobox';

describe('Combobox', () => {
  it('renders', () => {
    render(<Combobox options={[{ value: 'a', label: 'Alpha' }]} value={[]} onChange={() => {}} />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});
