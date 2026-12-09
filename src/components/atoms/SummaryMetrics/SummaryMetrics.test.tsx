import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SummaryMetrics } from './SummaryMetrics';

describe('SummaryMetrics', () => {
  it('lays the figures out in one column each', () => {
    render(
      <SummaryMetrics
        label="Totals"
        metrics={[
          { label: 'A', value: '1' },
          { label: 'B', value: '2' },
        ]}
      />,
    );
    const list = screen.getByLabelText('Totals');
    expect(list).toHaveClass('grid-cols-2');
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['A', 'B']);
  });
});
