import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SelectCombobox } from './SelectCombobox';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('SelectCombobox', () => {
  it('shows the placeholder for an unknown initial value', () => {
    render(<SelectCombobox fieldName="x" options={options} value="zzz" placeholder="Pick" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Pick');
  });

  it('reports an unknown prop', () => {
    const onError = vi.fn();
    // @ts-expect-error renderItem is not a JSON prop
    render(<SelectCombobox fieldName="x" options={options} renderItem="x" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'SelectCombobox', kind: 'props' }));
  });
});
