import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CardIcon } from './CardIcon';

describe('CardIcon', () => {
  it('is decorative without a label', () => {
    render(<CardIcon icon="file" />);
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('reports an unknown icon name', () => {
    const onError = vi.fn();
    // @ts-expect-error not a card icon
    render(<CardIcon icon="rocket" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'CardIcon', path: '/icon' }));
  });
});
