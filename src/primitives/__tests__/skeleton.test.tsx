import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from '../skeleton';

describe('Skeleton', () => {
  it('renders', () => {
    const { container } = render(<Skeleton className="h-4 w-12" />);
    expect(container.firstChild).toBeTruthy();
  });
});
