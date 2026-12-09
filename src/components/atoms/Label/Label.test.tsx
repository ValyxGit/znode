import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Label } from './Label';

describe('Label', () => {
  it('shows the label and description', () => {
    render(<Label label="Bank details" description="Used to match payments." />);
    expect(screen.getByText('Bank details')).toBeInTheDocument();
    expect(screen.getByText('Used to match payments.')).toBeInTheDocument();
  });

  it('reports an unknown prop', () => {
    const onError = vi.fn();
    // @ts-expect-error `title` is not a prop; use `label`
    render(<Label label="x" title="y" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'Label', kind: 'props' }));
  });
});
