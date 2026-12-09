import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('sends its label when it has no value', async () => {
    const onChange = vi.fn();
    render(<Button fieldName="next" label="Continue" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: 'Continue', trigger: 'commit' }));
  });

  it('reports an unknown variant', () => {
    const onError = vi.fn();
    // @ts-expect-error not a variant
    render(<Button fieldName="next" label="Continue" variant="huge" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/variant' }));
  });
});
