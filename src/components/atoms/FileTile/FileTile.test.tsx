import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { splitFileName } from './FileNameTooltip';
import { FileTile } from './FileTile';

describe('FileTile', () => {
  it.each([
    ['ledger Q2.xlsx', ['ledger Q2', '.xlsx']],
    ['backup.tar.gz', ['backup.tar', '.gz']],
    ['README', ['README', '']],
    ['.env', ['.env', '']],
    ['Q2. final version', ['Q2. final version', '']],
  ])('keeps the extension of %s apart', (name, parts) => {
    expect(splitFileName(name)).toEqual(parts);
  });

  it('shows the name and details', () => {
    render(<FileTile name="project-data.csv" details="1 record" />);
    expect(screen.getByText('project-data.csv')).toBeInTheDocument();
    expect(screen.getByText('1 record')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('links a download when the host gives a URL', () => {
    render(<FileTile name="a.csv" downloadUrl="https://example.test/a.csv" />);
    expect(screen.getByRole('link', { name: 'Download a.csv' })).toHaveAttribute('href', 'https://example.test/a.csv');
  });

  it('reports a script link as invalid props and renders nothing', () => {
    const onError = vi.fn();
    const { container } = render(<FileTile name="a.csv" downloadUrl="javascript:alert(1)" onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        component: 'FileTile',
        kind: 'props',
        path: '/downloadUrl',
        message: '"downloadUrl" must be a link to a file, not a script.',
      }),
    );
  });

  it('reports a missing name', () => {
    const onError = vi.fn();
    // @ts-expect-error name is required
    render(<FileTile onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileTile', kind: 'props' }));
  });
});
