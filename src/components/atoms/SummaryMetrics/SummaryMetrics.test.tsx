import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SummaryMetrics } from './SummaryMetrics';

describe('SummaryMetrics', () => {
  it('keeps the figures in order, in columns that fit the width', () => {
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
    expect(list.style.gridTemplateColumns).toContain('auto-fit');
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['A', 'B']);
  });
});
