import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CheckboxList } from './CheckboxList';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('CheckboxList', () => {
  it('reports an empty selection as invalid when required', async () => {
    const onChange = vi.fn();
    render(<CheckboxList fieldName="x" options={options} value={['a']} required onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: [], valid: false }));
  });

  it('drops initial values that are not options', async () => {
    const onChange = vi.fn();
    render(<CheckboxList fieldName="x" options={options} value={['zzz']} onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: ['b'] }));
  });

  it('shows the empty message when the search matches nothing', async () => {
    render(<CheckboxList fieldName="x" options={options} searchable emptyMessage="Nothing here" />);
    await userEvent.type(screen.getByRole('searchbox'), 'zz');
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
