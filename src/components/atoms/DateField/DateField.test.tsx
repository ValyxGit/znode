import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateField } from './DateField';

describe('DateField', () => {
  it('marks a date before min as invalid', () => {
    const onChange = vi.fn();
    render(<DateField fieldName="d" label="Date" min="2026-04-01" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-03-01' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: '2026-03-01',
        valid: false,
        issues: [{ path: '/', message: 'Choose 1 Apr 2026 or later.' }],
      }),
    );
  });

  it('sends text that is not a date as invalid, even when optional, and says why on blur', () => {
    const onChange = vi.fn();
    render(<DateField fieldName="d" label="Date" onChange={onChange} />);
    const input = screen.getByLabelText('Date');
    fireEvent.change(input, { target: { value: '31/02/2026' } });
    const issues = [{ path: '/', message: 'Enter a date as DD/MM/YYYY.' }];
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '', valid: false, issues }));
    expect(screen.queryByText('Enter a date as DD/MM/YYYY.')).toBeNull();
    fireEvent.blur(input);
    expect(screen.getByText('Enter a date as DD/MM/YYYY.')).toBeInTheDocument();
    expect(input).toHaveValue('31/02/2026');
    fireEvent.change(input, { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '', valid: true }));
  });

  it('tidies the typed date on blur', () => {
    const onChange = vi.fn();
    render(<DateField fieldName="d" label="Date" onChange={onChange} />);
    const input = screen.getByLabelText('Date');
    fireEvent.change(input, { target: { value: '5/1/27' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('05/01/2027');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '2027-01-05', trigger: 'commit', valid: true }),
    );
  });

  it('commits on blur only when the date changed', () => {
    const onChange = vi.fn();
    render(<DateField fieldName="d" label="Date" value="2026-01-01" onChange={onChange} />);
    const input = screen.getByLabelText('Date');
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '2026-02-01' } });
    fireEvent.blur(input);
    expect(onChange.mock.calls.map(([event]) => event.trigger)).toEqual(['input', 'commit']);
  });
});
