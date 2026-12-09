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
        issues: [{ path: '/', message: 'Choose 2026-04-01 or later.' }],
      }),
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
