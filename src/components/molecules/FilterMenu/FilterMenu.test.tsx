import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterMenu } from './FilterMenu';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('FilterMenu', () => {
  it('drops staged changes when closed without Apply', async () => {
    const onChange = vi.fn();
    render(<FilterMenu fieldName="f" label="Kind" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Kind: All' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Alpha' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Kind: All' }));
    expect(await screen.findByRole('checkbox', { name: 'Alpha' })).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('cannot apply an empty choice', async () => {
    render(<FilterMenu fieldName="f" label="Kind" options={options} />);
    await userEvent.click(screen.getByRole('button', { name: 'Kind: All' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'All' }));
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
  });
});
