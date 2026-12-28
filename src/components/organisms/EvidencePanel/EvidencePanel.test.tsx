import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SidePanel } from '@/components/atoms/SidePanel';
import { EvidencePanel } from './EvidencePanel';

// jsdom has no canvas for Univer to draw on.
vi.mock('@/components/molecules/Spreadsheet/univerGrid', () => ({
  createGrid: () => ({ setWidths: () => {}, setDark: () => {}, dispose: () => {} }),
}));

describe('EvidencePanel', () => {
  it('previews a file over the side panel the host shows it in', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('a\n1', { headers: { 'Content-Type': 'text/csv' } })),
    );
    try {
      const href = '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c';
      const cells = { a: { text: 'a.csv', href, isPreviewable: true } };
      render(
        <SidePanel open onOpenChange={() => {}} label="Evidence">
          <EvidencePanel
            summary={{ label: 'Summary' }}
            sections={[{ label: 'Files', columns: [{ key: 'a', label: 'A' }], rows: [{ value: 'r', cells }] }]}
          />
        </SidePanel>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Preview a.csv' }));
      expect(screen.getByRole('region', { name: 'a.csv' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Evidence' })).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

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
