import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { acceptHint, acceptsFile, formatBytes } from '@/components/atoms/FileDropTarget';
import { FileUpload } from './FileUpload';

function drop(input: HTMLElement, files: File[]) {
  fireEvent.change(input, { target: { files } });
}

describe('FileUpload', () => {
  it('matches accept tokens like the browser does', () => {
    expect(acceptsFile({ name: 'a.CSV', type: '' }, '.csv')).toBe(true);
    expect(acceptsFile({ name: 'a.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(acceptsFile({ name: 'a.pdf', type: 'application/pdf' }, '.csv,text/csv')).toBe(false);
  });

  it('formats sizes', () => {
    expect([formatBytes(900), formatBytes(2048), formatBytes(5 * 1024 * 1024)]).toEqual(['900 B', '2 KB', '5 MB']);
  });

  it('rejects a file that is too large and does not send it', () => {
    const onChange = vi.fn();
    render(<FileUpload fieldName="f" label="File" maxSize={10} onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['01234567890'], 'big.csv')]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('big.csv is larger than 10 B.')).toBeInTheDocument();
  });

  it('replaces the file in single mode', () => {
    const onChange = vi.fn();
    render(<FileUpload fieldName="f" label="File" onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    drop(screen.getByLabelText('Replace file'), [new File(['b'], 'b.csv')]);
    expect(onChange.mock.lastCall?.[0].value.map((f: { name: string }) => f.name)).toEqual(['b.csv']);
  });

  it('describes accepted types and the size limit', () => {
    expect(acceptHint('.csv, .xlsx', 1024 * 1024)).toBe('CSV, XLSX up to 1 MB');
    expect(acceptHint('application/pdf', undefined)).toBe('application/pdf');
    expect(acceptHint(undefined, undefined)).toBe('');
  });

  it('shows a single file with the host validation in place of the drop area', () => {
    render(
      <FileUpload
        fieldName="f"
        label="File"
        value={[{ name: 'a.csv', size: 37, type: 'text/csv' }]}
        validation={{ status: 'valid', message: 'CSV validated', details: '1 record' }}
      />,
    );
    expect(screen.getByText('1 record')).toBeInTheDocument();
    expect(screen.getByText('CSV validated')).toBeInTheDocument();
    expect(screen.queryByText('Drop a file here or browse')).toBeNull();
  });
});

const upload = { href: '/aiWorkflow/documents/upload', method: 'POST' };

function answer(status: number, body: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );
}

describe('FileUpload with upload', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('posts the file as multipart `file` and sends { name, size, type, id } once the server answers', async () => {
    let reply: (response: Promise<Response>) => void = () => {};
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => (reply = (r) => void r.then(resolve))));
    vi.stubGlobal('fetch', fetchMock);
    const onChange = vi.fn();
    render(<FileUpload fieldName="ourLedger" label="Our ledger" upload={upload} onChange={onChange} />);

    const file = new File(['date,amount'], 'ours.csv', { type: 'text/csv' });
    drop(screen.getByLabelText('Our ledger', { selector: 'input' }), [file]);

    // Picked: listed without an id, so the answer is not ready yet.
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: [{ name: 'ours.csv', size: file.size, type: 'text/csv' }], valid: false }),
    );
    expect(screen.getByText('Uploading…')).toBeInTheDocument();
    const [href, init] = fetchMock.mock.lastCall as unknown as [string, RequestInit];
    expect(href).toBe('/aiWorkflow/documents/upload');
    expect(init).toMatchObject({ method: 'POST', credentials: 'include' });
    expect((init.body as FormData).get('file')).toBe(file);

    await act(async () => reply(answer(200, { error: null, message: 'File uploaded', data: { id: 'aiwfdoc_1' } })));
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith({
        fieldName: 'ourLedger',
        component: 'FileUpload',
        value: [{ name: 'ours.csv', size: file.size, type: 'text/csv', id: 'aiwfdoc_1' }],
        trigger: 'commit',
        valid: true,
      }),
    );
    expect(screen.queryByText('Uploading…')).toBeNull();
  });

  it('drops a file the server refused and says why', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => answer(413, { error: 'File too large', message: 'Upload failed', data: null })),
    );
    const onChange = vi.fn();
    render(<FileUpload fieldName="f" label="File" upload={upload} onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);

    expect(await screen.findByText('a.csv was not uploaded: File too large.')).toBeInTheDocument();
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ value: [], valid: true });
  });

  it.each([
    ['a full URL', 'https://evil.test/upload'],
    ['a protocol-relative URL', '//evil.test/upload'],
    ['a path that climbs', '/aiWorkflow/../admin'],
    ['a query', '/aiWorkflow/documents/upload?to=x'],
    ['a relative path', 'aiWorkflow/documents/upload'],
  ])('rejects %s as the upload href and renders nothing', (_name, href) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const onError = vi.fn();
    const { container } = render(<FileUpload fieldName="f" label="File" upload={{ href }} onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileUpload', kind: 'props', path: '/upload/href' }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts to baseUrl + href when the host gives a base, and rejects an unsafe base', async () => {
    const fetchMock = vi.fn(() => answer(200, { error: null, data: { id: 'aiwfdoc_9' } }));
    vi.stubGlobal('fetch', fetchMock);
    render(<FileUpload fieldName="f" label="File" upload={{ href: '/a/upload', baseUrl: 'https://api.test' }} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    expect(fetchMock.mock.lastCall?.[0]).toBe('https://api.test/a/upload');

    const onError = vi.fn();
    render(<FileUpload fieldName="g" upload={{ href: '/a', baseUrl: 'javascript:alert(1)' }} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ path: '/upload/baseUrl' }));
  });

  it('accepts only POST and PUT', () => {
    const onError = vi.fn();
    render(<FileUpload fieldName="f" upload={{ href: '/a/b', method: 'DELETE' as never }} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ path: '/upload/method' }));
  });

  it('cancels the upload of a removed file', async () => {
    const signals: AbortSignal[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((_href: string, init: RequestInit) => {
        signals.push(init.signal!);
        return new Promise<Response>(() => {});
      }),
    );
    render(<FileUpload fieldName="f" label="File" allowMultiple upload={upload} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.csv' }));
    expect(signals[0]?.aborted).toBe(true);
  });
});
