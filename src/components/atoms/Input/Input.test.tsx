import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('commits on blur only when the value changed', async () => {
    const onChange = vi.fn();
    render(<Input fieldName="amount" label="Amount" inputType="number" onChange={onChange} />);
    const input = screen.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.type(input, '12');
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '12', trigger: 'commit', valid: true }));
  });

  it('reports an unknown prop', () => {
    const onError = vi.fn();
    // @ts-expect-error `title` is not a prop
    render(<Input fieldName="name" title="Name" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/title' }));
  });

  it('checks a time is "HH:mm", without seconds', () => {
    const onChange = vi.fn();
    const { container } = render(<Input fieldName="t" inputType="time" onChange={onChange} />);
    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: '21:05:30' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Enter a time as HH:mm.' }] }),
    );
    fireEvent.change(input, { target: { value: '21:05' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '21:05', valid: true }));
  });
});
