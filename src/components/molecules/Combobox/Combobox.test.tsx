import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Combobox } from './Combobox';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('Combobox', () => {
  it('removes a chip and sends the rest', async () => {
    const onChange = vi.fn();
    render(<Combobox fieldName="x" label="X" options={options} value={['a', 'b']} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: ['b'] }));
  });

  it('has no remove buttons when read-only', () => {
    render(<Combobox fieldName="x" options={options} value={['a']} readOnly />);
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull();
  });
});
