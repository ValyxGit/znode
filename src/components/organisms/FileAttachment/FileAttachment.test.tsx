import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileAttachment } from './FileAttachment';

const src = '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c';

// jsdom has no canvas for Univer to draw on; the Default story opens a real sheet.
vi.mock('@/components/molecules/Spreadsheet/univerGrid', () => ({
  createGrid: () => ({ setWidths: () => {}, setDark: () => {}, dispose: () => {} }),
}));

describe('FileAttachment', () => {
  it('shows the name and details', () => {
    render(<FileAttachment name="project-data.csv" details="1 record" />);
    expect(screen.getByText('project-data.csv')).toBeInTheDocument();
    expect(screen.getByText('1 record')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each(['statement.pdf', 'notes.txt', 'README'])('only downloads %s', (name) => {
    render(<FileAttachment name={name} src={src} />);
    expect(screen.getByRole('link', { name: `Download ${name}` })).toHaveAttribute('href', src);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each(['a.csv', 'b.xlsx', 'C.XLS'])('opens %s in a side panel', (name) => {
    render(<FileAttachment name={name} src={src} />);
    expect(screen.getByRole('link', { name: `Download ${name}` })).toBeInTheDocument();
    expect(screen.queryByRole('region')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: (accessible) => accessible.startsWith(`Open ${name}`) }));
    expect(screen.getByRole('region', { name })).toBeInTheDocument();
  });

  it('closes the panel', () => {
    render(<FileAttachment name="a.csv" src={src} />);
    fireEvent.click(screen.getByRole('button', { name: /^Open a\.csv/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('puts the host’s baseUrl in front of src, for the download and the preview', async () => {
    const fetchFile = vi.fn<typeof fetch>(
      async () => new Response('Account\nCash\n', { headers: { 'Content-Type': 'text/csv' } }),
    );
    vi.stubGlobal('fetch', fetchFile);
    try {
      render(<FileAttachment name="a.csv" src={src} baseUrl="https://stage-api.valyx.com" />);
      const url = `https://stage-api.valyx.com${src}`;
      expect(screen.getByRole('link', { name: 'Download a.csv' })).toHaveAttribute('href', url);

      fireEvent.click(screen.getByRole('button', { name: /^Open a\.csv/ }));
      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('Cash'));
      expect(fetchFile).toHaveBeenCalledWith(url, expect.objectContaining({ credentials: 'include' }));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c',
    '/aiWorkflow/documents/file?documentRef=ai-workflow%2Facme%2Fledger-recon%2Frecon.xlsx',
  ])('accepts %s', (link) => {
    const onError = vi.fn();
    render(<FileAttachment name="a.csv" src={link} onError={onError} />);
    expect(onError).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Download a.csv' })).toHaveAttribute('href', link);
  });

  it.each([
    ['a script link', 'javascript:alert(1)'],
    ['another host', 'https://evil.test/aiWorkflow/documents/file?documentRef=x'],
    ['a protocol-relative link', '//evil.test/aiWorkflow/documents/file?documentRef=x'],
    ['another API route', '/aiWorkflow/documents/aiwfdoc_3f9c/download'],
    ['no reference', '/aiWorkflow/documents/file?documentRef='],
    ['a reference with a space', '/aiWorkflow/documents/file?documentRef=a b'],
    ['a data link', 'data:text/csv,a'],
    ['an empty link', ''],
  ])('reports %s as invalid props and renders nothing', (_name, link) => {
    const onError = vi.fn();
    const { container } = render(<FileAttachment name="a.csv" src={link} onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileAttachment', kind: 'props', path: '/src' }),
    );
  });

  it('reports a baseUrl that is not an http(s) origin', () => {
    const onError = vi.fn();
    const { container } = render(
      <FileAttachment name="a.csv" src={src} baseUrl="javascript:alert(1)//" onError={onError} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileAttachment', kind: 'props', path: '/baseUrl' }),
    );
  });

  it('reports a missing name', () => {
    const onError = vi.fn();
    // @ts-expect-error name is required
    render(<FileAttachment onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileAttachment', kind: 'props' }));
  });
});
