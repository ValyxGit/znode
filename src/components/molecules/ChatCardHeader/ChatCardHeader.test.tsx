import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatCardHeader } from './ChatCardHeader';

describe('ChatCardHeader', () => {
  it('renders the label as a heading', () => {
    render(<ChatCardHeader label="Confirm the period" />);
    expect(screen.getByRole('heading', { name: 'Confirm the period' })).toBeInTheDocument();
  });

  it('reports the old `title` prop', () => {
    const onError = vi.fn();
    // @ts-expect-error `title` was renamed to `label`
    render(<ChatCardHeader title="x" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'ChatCardHeader', kind: 'props' }));
  });
});
