import { describe, expect, it } from 'vitest';
import { dateToIso, formatDateInput, isoToDate, parseDateInput } from './dateInput';

describe('parseDateInput', () => {
  it.each(['15/01/2027', '15-1-2027', '15.01.2027', '15012027', '15 Jan 2027', '15 January, 2027', '2027-01-15'])(
    'reads %s day first',
    (text) => expect(parseDateInput(text)).toBe('2027-01-15'),
  );

  it.each(['', '15/01', '31/02/2027', '01/13/2027', '15 Foo 2027', 'tomorrow'])('does not read "%s"', (text) =>
    expect(parseDateInput(text, { shortYear: true })).toBeNull(),
  );

  it('reads a two-digit year only when typing is done', () => {
    expect(parseDateInput('15/01/27')).toBeNull();
    expect(parseDateInput('15/01/27', { shortYear: true })).toBe('2027-01-15');
  });

  it('round-trips through the field text and the calendar', () => {
    expect(formatDateInput('2027-01-15')).toBe('15/01/2027');
    expect(dateToIso(isoToDate('2027-01-15')!)).toBe('2027-01-15');
  });
});
