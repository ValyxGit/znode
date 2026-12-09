import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RadioGroup } from './RadioGroup';

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];

describe('RadioGroup', () => {
  it('does not re-send the value when the checked radio is clicked again', async () => {
    const onChange = vi.fn();
    render(<RadioGroup fieldName="x" label="X" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'A' }));
    await userEvent.click(screen.getByRole('radio', { name: 'A' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('reports a duplicate-free but malformed option', () => {
    const onError = vi.fn();
    // @ts-expect-error label is required
    render(<RadioGroup fieldName="x" options={[{ value: 'a' }, { value: 'b', label: 'B' }]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/options/0/label' }));
  });
});
