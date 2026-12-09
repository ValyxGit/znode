import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('sends the full text, then commits on blur', async () => {
    const onChange = vi.fn();
    render(<Textarea fieldName="note" label="Note" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'ok');
    await userEvent.tab();
    expect(onChange.mock.calls.map(([e]) => [e.value, e.trigger])).toEqual([
      ['o', 'input'],
      ['ok', 'input'],
      ['ok', 'commit'],
    ]);
  });

  it('reports a missing fieldName', () => {
    const onError = vi.fn();
    // @ts-expect-error fieldName is required
    render(<Textarea label="Note" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/fieldName' }));
  });
});
