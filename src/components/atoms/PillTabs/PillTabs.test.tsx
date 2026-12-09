import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PillTabs } from './PillTabs';

describe('PillTabs', () => {
  it('starts on the first enabled tab when no value is given', () => {
    render(
      <PillTabs
        fieldName="view"
        options={[
          { value: 'a', label: 'A', disabled: true },
          { value: 'b', label: 'B' },
        ]}
      />,
    );
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reports too many tabs', () => {
    const onError = vi.fn();
    const options = Array.from({ length: 7 }, (_, i) => ({ value: `t${i}`, label: `T${i}` }));
    render(<PillTabs fieldName="view" options={options} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/options' }));
  });
});
