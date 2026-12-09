import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RecipientReview } from './RecipientReview';

const options = [
  { value: 'b', label: 'Beta', email: 'b@example.test' },
  { value: 'a', label: 'Alpha', email: 'a@example.test' },
];

describe('RecipientReview', () => {
  it('keeps the options order in the value', async () => {
    const onChange = vi.fn();
    render(<RecipientReview fieldName="r" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Include Alpha' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Include Beta' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['b', 'a'] }));
  });

  it('leaves out the group and status columns when no recipient has them', () => {
    render(<RecipientReview fieldName="r" options={options} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Status/ })).toBeNull();
  });

  it('searches the address too', async () => {
    render(<RecipientReview fieldName="r" options={options} />);
    await userEvent.type(screen.getByRole('searchbox'), 'a@example');
    expect(screen.queryByText('Beta')).toBeNull();
  });
});
