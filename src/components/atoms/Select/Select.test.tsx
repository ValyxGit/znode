import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

const options = [
  { value: 'INR', label: 'INR' },
  { value: 'USD', label: 'USD' },
];

describe('Select', () => {
  it('ignores an initial value that is not an option', () => {
    render(<Select fieldName="currency" label="Currency" options={options} value="GBP" placeholder="Pick one" />);
    expect(screen.getByRole('combobox', { name: 'Currency' })).toHaveTextContent('Pick one');
  });

  it('reports an empty options list', () => {
    const onError = vi.fn();
    render(<Select fieldName="currency" options={[]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/options' }));
  });
});
