import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('sends the full value on every toggle', async () => {
    const onChange = vi.fn();
    render(<Checkbox fieldName="agree" label="I agree" onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onChange.mock.calls.map(([event]) => event.value)).toEqual([true, false]);
  });

  it('reports a non-boolean initial value', () => {
    const onError = vi.fn();
    // @ts-expect-error value must be a boolean
    render(<Checkbox fieldName="agree" label="I agree" value="yes" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/value' }));
  });
});
