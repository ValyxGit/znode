import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BulletList } from './BulletList';

describe('BulletList', () => {
  it('shows the points in order under the title, with repeats', () => {
    render(<BulletList label="Findings" items={['One', 'Two', 'One']} />);
    expect(screen.getByRole('list', { name: 'Findings' }).tagName).toBe('UL');
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['One', 'Two', 'One']);
  });

  it('uses an ordered list for numbers', () => {
    render(<BulletList label="Ranking" appearance="numbered" items={['First']} />);
    expect(screen.getByRole('list', { name: 'Ranking' }).tagName).toBe('OL');
  });

  it('needs a title', () => {
    const onError = vi.fn();
    // @ts-expect-error label is required
    const { container } = render(<BulletList items={['One']} onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'BulletList', kind: 'props' }));
  });
});
