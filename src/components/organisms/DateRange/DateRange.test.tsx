import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateRange } from './DateRange';

const options = [{ value: 'q1', label: 'Q1', start: '2026-04-01', end: '2026-06-30' }];

describe('DateRange', () => {
  it('opening the custom row replaces a preset answer', async () => {
    const onChange = vi.fn();
    render(
      <DateRange
        fieldName="p"
        options={options}
        value={{ start: '2026-04-01', end: '2026-06-30', option: 'q1' }}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /Custom range/ }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: { start: '', end: '' }, trigger: 'input' }));
    expect(screen.getByRole('radio', { name: /Q1/ })).toHaveAttribute('aria-checked', 'false');
  });

  it('marks a custom end before the start as invalid', async () => {
    const onChange = vi.fn();
    render(<DateRange fieldName="p" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /Custom range/ }));
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-05-01' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-04-01' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fieldName: 'p',
        component: 'DateRange',
        valid: false,
        issues: [{ path: '/end', message: 'The end date must be on or after the start date.' }],
      }),
    );
  });

  it('reports a malformed initial value', () => {
    const onError = vi.fn();
    render(
      <DateRange
        fieldName="p"
        options={options}
        // @ts-expect-error start must be a date
        value={{ start: 'soon', end: '' }}
        onError={onError}
      />,
    );
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'DateRange', path: '/value/start' }));
  });
});
