import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('shows the label', () => {
    render(<StatusBadge label="Matched" tone="success" />);
    expect(screen.getByText('Matched')).toHaveClass('text-success-700');
  });

  it('reports an empty label', () => {
    const onError = vi.fn();
    render(<StatusBadge label="" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'StatusBadge', path: '/label' }));
  });
});
