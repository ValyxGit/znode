import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders the requested number of lines', () => {
    render(<Skeleton lines={5} label="Loading invoices" />);
    expect(screen.getByRole('status', { name: 'Loading invoices' }).children).toHaveLength(5);
  });

  it('reports too many lines', () => {
    const onError = vi.fn();
    render(<Skeleton lines={11} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'Skeleton', path: '/lines' }));
  });
});
