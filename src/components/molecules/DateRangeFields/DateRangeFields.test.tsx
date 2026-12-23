import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateRangeFields, dateRangeIssues } from './DateRangeFields';

describe('DateRangeFields', () => {
  it('reports the missing half of a range', () => {
    expect(dateRangeIssues({ start: '2026-01-01', end: '' }, {})).toEqual([
      { path: '/end', message: 'Enter an end date.' },
    ]);
  });

  it('sends an end before the start as invalid', () => {
    const onChange = vi.fn();
    render(<DateRangeFields fieldName="p" value={{ start: '2026-03-01', end: '' }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-02-01' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        valid: false,
        issues: [{ path: '/end', message: 'The end date must be on or after the start date.' }],
      }),
    );
  });

  it('keeps the range invalid while one date is half typed', () => {
    const onChange = vi.fn();
    render(<DateRangeFields fieldName="p" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '01/0' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: { start: '', end: '' },
        valid: false,
        issues: [{ path: '/start', message: 'Enter a date as DD/MM/YYYY.' }],
      }),
    );
  });

  it('is empty for `required` until both dates are set', () => {
    const onChange = vi.fn();
    render(<DateRangeFields fieldName="p" required onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-03-01' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
    );
  });
});
