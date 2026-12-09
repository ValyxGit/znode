import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Separator } from './Separator';

describe('Separator', () => {
  it('renders vertically when asked', () => {
    const { container } = render(<Separator orientation="vertical" />);
    expect(container.querySelector('[data-orientation="vertical"]')).not.toBeNull();
  });

  it('reports an unknown orientation', () => {
    const onError = vi.fn();
    // @ts-expect-error not an orientation
    render(<Separator orientation="diagonal" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'Separator', path: '/orientation' }));
  });
});
