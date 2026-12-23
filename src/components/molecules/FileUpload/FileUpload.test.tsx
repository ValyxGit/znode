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

  it.each([
    ['missing', undefined],
    ['empty', ''],
  ])('reports an %s accept and renders nothing', (_name, accept) => {
    const onError = vi.fn();
    const { container } = render(<FileUpload fieldName="f" label="File" accept={accept as never} onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileUpload', kind: 'props', path: '/accept' }),
    );
  });

  it('formats sizes', () => {
    expect([formatBytes(900), formatBytes(2048), formatBytes(5 * 1024 * 1024)]).toEqual(['900 B', '2 KB', '5 MB']);
  });

  it('rejects a file that is too large and does not send it', () => {
    const onChange = vi.fn();
    render(<FileUpload accept=".csv" fieldName="f" label="File" maxSize={10} onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['01234567890'], 'big.csv')]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('big.csv is too large. Choose a file up to 10 B.')).toBeInTheDocument();
  });

  it('replaces the file in single mode', () => {
    const onChange = vi.fn();
    render(<FileUpload accept=".csv" fieldName="f" label="File" onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['b'], 'b.csv')]);
    expect(onChange.mock.lastCall?.[0].value.map((f: { name: string }) => f.name)).toEqual(['b.csv']);
  });

  it('adds files to the ones already chosen with allowMultiple', () => {
    const onChange = vi.fn();
    render(<FileUpload accept=".csv" fieldName="f" label="File" allowMultiple onChange={onChange} />);
    const names = () => onChange.mock.lastCall?.[0].value.map((f: { name: string }) => f.name);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv'), new File(['b'], 'b.csv')]);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['c'], 'c.csv')]);
    expect(names()).toEqual(['a.csv', 'b.csv', 'c.csv']);
    // The same name again replaces that file instead of listing it twice.
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a2'], 'a.csv')]);
    expect(names()).toEqual(['b.csv', 'c.csv', 'a.csv']);
  });

  it('describes accepted types and the size limit', () => {
    expect(acceptHint('.csv, .xlsx', 1024 * 1024)).toBe('CSV or XLSX · Up to 1 MB');
    expect(acceptHint('.csv,.xls,.xlsx', 10 * 1024 * 1024, true)).toBe('CSV, XLS or XLSX · Up to 10 MB each');
    expect(acceptHint('application/pdf', undefined)).toBe('application/pdf');
    expect(acceptHint(undefined, undefined)).toBe('');
  });

  it('shows a single file with the host validation under the drop area', () => {
    render(
      <FileUpload
        accept=".csv"
        fieldName="f"
        label="File"
        value={[{ name: 'a.csv', size: 37, type: 'text/csv' }]}
        validation={{ status: 'valid', message: 'CSV validated', details: '1 record' }}
      />,
    );
    expect(screen.getByText('1 record')).toBeInTheDocument();
    expect(screen.getByText('CSV validated')).toBeInTheDocument();
    expect(screen.getByText('Drop a file here or browse')).toBeInTheDocument();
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
    render(<FileUpload accept=".csv" fieldName="ourLedger" label="Our ledger" upload={upload} onChange={onChange} />);

    const file = new File(['date,amount'], 'ours.csv', { type: 'text/csv' });
    drop(screen.getByLabelText('Our ledger', { selector: 'input' }), [file]);

    // Picked: listed without an id, so the answer is not ready yet.
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: [{ name: 'ours.csv', size: file.size, type: 'text/csv' }], valid: false }),
    );
    expect(screen.getByText('Reading the file…')).toBeInTheDocument();
    expect(screen.getByLabelText('Our ledger', { selector: 'input' })).toBeDisabled();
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
    expect(screen.queryByText('Reading the file…')).toBeNull();
    expect(screen.getByLabelText('Our ledger', { selector: 'input' })).toBeEnabled();
  });

  it('drops a file the server refused and shows only its message', async () => {
    const message = 'postman.zip is not a file a workflow can read. Upload an Excel, CSV or PDF file.';
    vi.stubGlobal(
      'fetch',
      vi.fn(() => answer(400, { error: 'INVALID_ARGUMENT', message })),
    );
    const onChange = vi.fn();
    render(<FileUpload accept=".zip" fieldName="f" label="File" upload={upload} onChange={onChange} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'postman.zip')]);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByText(/INVALID_ARGUMENT|was not uploaded/)).toBeNull();
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ value: [], valid: true });
  });

  it('does not show a success message as the reason when the answer has no id', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => answer(200, { error: null, message: 'File uploaded', data: null })),
    );
    render(<FileUpload accept=".csv" fieldName="f" label="File" upload={upload} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);

    expect(await screen.findByText('a.csv was not uploaded: the server answered 200.')).toBeInTheDocument();
    expect(screen.queryByText('File uploaded')).toBeNull();
  });

  it('names the file and the error when the server sends no message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => answer(413, { error: 'File too large', data: null })),
    );
    render(<FileUpload accept=".csv" fieldName="f" label="File" upload={upload} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);

    expect(await screen.findByText('a.csv was not uploaded: File too large.')).toBeInTheDocument();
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
    const { container } = render(
      <FileUpload accept=".csv" fieldName="f" label="File" upload={{ href }} onError={onError} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileUpload', kind: 'props', path: '/upload/href' }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts to baseUrl + href when the host gives a base, and rejects an unsafe base', async () => {
    const fetchMock = vi.fn(() => answer(200, { error: null, data: { id: 'aiwfdoc_9' } }));
    vi.stubGlobal('fetch', fetchMock);
    render(
      <FileUpload
        accept=".csv"
        fieldName="f"
        label="File"
        upload={{ href: '/a/upload', baseUrl: 'https://api.test' }}
      />,
    );
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    expect(fetchMock.mock.lastCall?.[0]).toBe('https://api.test/a/upload');

    const onError = vi.fn();
    render(
      <FileUpload
        accept=".csv"
        fieldName="g"
        upload={{ href: '/a', baseUrl: 'javascript:alert(1)' }}
        onError={onError}
      />,
    );
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ path: '/upload/baseUrl' }));
  });

  it("sends the host's headers with each upload, but never Content-Type", async () => {
    const fetchMock = vi.fn((_href: string, _init: RequestInit) => answer(200, { error: null, data: { id: 'doc_1' } }));
    vi.stubGlobal('fetch', fetchMock);
    const headers = { 'X-Valyx-CSRF-Token': 'token-1', 'content-type': 'text/plain' };
    render(<FileUpload accept=".csv" fieldName="f" label="File" upload={{ ...upload, headers }} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);

    const init = fetchMock.mock.lastCall?.[1];
    expect(init?.headers).toEqual({ 'X-Valyx-CSRF-Token': 'token-1' });
    expect(init?.body).toBeInstanceOf(FormData);
    expect(init?.credentials).toBe('include');
  });

  it('sends the headers the host gives at the time a file is picked', async () => {
    const fetchMock = vi.fn((_href: string, _init: RequestInit) => answer(200, { error: null, data: { id: 'doc_1' } }));
    vi.stubGlobal('fetch', fetchMock);
    const props = { fieldName: 'f', label: 'File', accept: '.csv', allowMultiple: true };
    const { rerender } = render(<FileUpload {...props} upload={{ ...upload, headers: { 'X-Token': 'old' } }} />);
    rerender(<FileUpload {...props} upload={{ ...upload, headers: { 'X-Token': 'new' } }} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);

    expect(fetchMock.mock.lastCall?.[1].headers).toEqual({ 'X-Token': 'new' });
  });

  it.each([
    ['a header name with a space', { 'X Token': 'a' }, '/upload/headers'],
    ['a header value with a line break', { 'X-Token': 'a\r\nInjected: b' }, '/upload/headers'],
  ])('rejects %s and renders nothing', (_name, headers, path) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const onError = vi.fn();
    const { container } = render(
      <FileUpload accept=".csv" fieldName="f" upload={{ ...upload, headers }} onError={onError} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'props', path: expect.stringContaining(path) }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('accepts only POST and PUT', () => {
    const onError = vi.fn();
    render(
      <FileUpload accept=".csv" fieldName="f" upload={{ href: '/a/b', method: 'DELETE' as never }} onError={onError} />,
    );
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
    render(<FileUpload accept=".csv" fieldName="f" label="File" allowMultiple upload={upload} />);
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['a'], 'a.csv')]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.csv' }));
    expect(signals[0]?.aborted).toBe(true);
  });
});
