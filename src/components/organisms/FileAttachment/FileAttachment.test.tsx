import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileAttachment } from './FileAttachment';

describe('FileAttachment', () => {
  it('shows the name and details', () => {
    render(<FileAttachment name="project-data.csv" details="1 record" />);
    expect(screen.getByText('project-data.csv')).toBeInTheDocument();
    expect(screen.getByText('1 record')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each(['statement.pdf', 'notes.txt', 'README'])('only downloads %s', (name) => {
    render(<FileAttachment name={name} downloadUrl="https://example.test/file" />);
    expect(screen.getByRole('link', { name: `Download ${name}` })).toHaveAttribute('href', 'https://example.test/file');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each(['a.csv', 'b.xlsx', 'C.XLS'])('opens %s in a side panel', (name) => {
    render(<FileAttachment name={name} downloadUrl="https://example.test/file" />);
    expect(screen.getByRole('link', { name: `Download ${name}` })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: (accessible) => accessible.startsWith(`Open ${name}`) }));
    expect(screen.getByRole('dialog', { name })).toBeInTheDocument();
  });

  it('closes the panel', () => {
    render(<FileAttachment name="a.csv" downloadUrl="data:text/csv,a" />);
    fireEvent.click(screen.getByRole('button', { name: /^Open a\.csv/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['a script link', 'javascript:alert(1)', '"downloadUrl" must be a link to a file, not a script.'],
    ['a disguised script link', ' JavaScript:alert(1)', '"downloadUrl" must be a link to a file, not a script.'],
    ['a script link split by a tab', 'java\tscript:alert(1)', '"downloadUrl" must be a link to a file, not a script.'],
    ['a VBScript link', 'vbscript:msgbox(1)', '"downloadUrl" must be a link to a file, not a script.'],
    ['text that is not a URL', 'http://[not a host', '"downloadUrl" must be a URL.'],
  ])('reports %s as invalid props and renders nothing', (_name, downloadUrl, message) => {
    const onError = vi.fn();
    const { container } = render(<FileAttachment name="a.csv" downloadUrl={downloadUrl} onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileAttachment', kind: 'props', path: '/downloadUrl', message }),
    );
  });

  it.each([
    '/api/documents/7/download',
    'https://files.example/a.csv',
    'blob:https://app.example/1',
    'data:text/csv,a',
  ])('accepts %s as a link', (downloadUrl) => {
    const onError = vi.fn();
    render(<FileAttachment name="a.csv" downloadUrl={downloadUrl} onError={onError} />);
    expect(onError).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Download a.csv' })).toHaveAttribute('href', downloadUrl);
  });

  it('treats an empty downloadUrl as no download', () => {
    const onError = vi.fn();
    render(<FileAttachment name="a.csv" downloadUrl="" onError={onError} />);
    expect(onError).not.toHaveBeenCalled();
    expect(screen.getByText('a.csv')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('reports a missing name', () => {
    const onError = vi.fn();
    // @ts-expect-error name is required
    render(<FileAttachment onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileAttachment', kind: 'props' }));
  });
});
