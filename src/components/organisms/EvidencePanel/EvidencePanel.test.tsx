import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EvidencePanel } from './EvidencePanel';

describe('EvidencePanel', () => {
  it('shows the status and the identifiers in the summary', () => {
    render(
      <EvidencePanel
        summary={{
          label: 'Summary',
          status: { label: 'Matched', tone: 'success' },
          details: [{ label: 'Reference ID', value: 'PR-9' }],
        }}
      />,
    );
    expect(screen.getByText('Matched')).toHaveClass('text-success-700');
    expect(screen.getByRole('term')).toHaveTextContent('Reference ID');
    expect(screen.getByRole('definition')).toHaveTextContent('PR-9');
  });

  it('puts the footnote under the last table', () => {
    render(
      <EvidencePanel
        summary={{ label: 'Summary' }}
        sections={[{ label: 'Rows', columns: [{ key: 'a', label: 'A' }], rows: [] }]}
        footnote="Matched by reference."
      />,
    );
    expect(screen.getByText('Matched by reference.').previousElementSibling).toHaveAttribute('data-slot', 'data-table');
  });
});
