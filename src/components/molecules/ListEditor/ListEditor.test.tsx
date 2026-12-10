import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ListEditor } from './ListEditor';

describe('ListEditor', () => {
  it('reports blank items and repeats, ignoring case and spaces', async () => {
    const onChange = vi.fn();
    render(<ListEditor fieldName="l" value={['Alpha', '']} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Item 2' }), ' alpha ');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/1', message: 'Item 2 repeats Item 1.' }] }),
    );
  });

  it('sends input while typing and commits once on leaving the field', async () => {
    const onChange = vi.fn();
    render(<ListEditor fieldName="l" value={['A']} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Item 1' }), 'b');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ['Ab'], trigger: 'input' }));
    await userEvent.tab();
    await userEvent.tab();
    expect(onChange.mock.calls.filter(([event]) => event.trigger === 'commit')).toHaveLength(1);
  });

  it('reports a list shorter than minItems', async () => {
    const onChange = vi.fn();
    render(<ListEditor fieldName="l" value={['A']} minItems={2} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Delete Item 1' })).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Item 1' }), 'b');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: ['Ab'], issues: [{ path: '/', message: 'Add at least 2 items.' }] }),
    );
  });
});
