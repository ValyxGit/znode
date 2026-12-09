import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActivityDetails } from './ActivityDetails';

describe('ActivityDetails', () => {
  it('renders each item as a term and definition', () => {
    render(<ActivityDetails items={[{ label: 'Amount', value: '₹1,200' }]} />);
    expect(screen.getByRole('term')).toHaveTextContent('Amount');
    expect(screen.getByRole('definition')).toHaveTextContent('₹1,200');
  });

  it('reports the old tuple `rows` prop', () => {
    const onError = vi.fn();
    // @ts-expect-error `rows` was replaced by `items`
    render(<ActivityDetails items={[{ label: 'A', value: 'B' }]} rows={[['A', 'B']]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'ActivityDetails', kind: 'props' }));
  });
});
