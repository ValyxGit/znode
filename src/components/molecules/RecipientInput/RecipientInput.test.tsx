import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RecipientInput, splitAddresses } from './RecipientInput';

describe('RecipientInput', () => {
  it('splits on commas, semicolons and whitespace', () => {
    expect(splitAddresses(' a@b.co, c@d.co;e@f.co\ng@h.co ')).toEqual(['a@b.co', 'c@d.co', 'e@f.co', 'g@h.co']);
  });

  it('adds a chip on blur and ignores a duplicate in another case', async () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" label="To" value={['a@b.co']} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'To' });
    await userEvent.type(input, 'A@B.co');
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.type(input, 'c@d.co');
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['a@b.co', 'c@d.co'] }));
  });

  it('splits a pasted list into chips', () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a@b.co; c@d.co' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['a@b.co', 'c@d.co'] }));
  });

  it('removes the last chip with Backspace in an empty field', async () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" value={['a@b.co', 'c@d.co']} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), '{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['a@b.co'] }));
  });

  it('stops at maxItems', async () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" maxItems={1} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'a@b.co, c@d.co{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['a@b.co'] }));
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
  });

  it('reports an empty list as invalid when required', async () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" required value={['a@b.co']} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove a@b.co' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: [], valid: false }));
  });

  it('adds a role by its label or value, shows its label, and rejects unknown words', async () => {
    const onChange = vi.fn();
    const roles = [{ value: 'primary-billing', label: 'Primary billing contact' }];
    render(<RecipientInput fieldName="to" label="To" roles={roles} onChange={onChange} />);
    const field = screen.getByRole('combobox', { name: 'To' });
    await userEvent.type(field, 'primary billing contact{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['primary-billing'] }));
    expect(screen.getByText('Primary billing contact')).toBeInTheDocument();
    await userEvent.type(field, 'finance{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('"finance" is not an email address or a role.');
  });

  it('reports an initial value that is neither an email address nor a role', async () => {
    const onChange = vi.fn();
    render(<RecipientInput fieldName="to" label="To" value={['ops']} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'To' }), 'a@b.example{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/0', message: '"ops" is not an email address.' }] }),
    );
  });
});
