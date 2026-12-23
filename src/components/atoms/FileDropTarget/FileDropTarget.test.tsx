import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileDropTarget } from './FileDropTarget';
import { acceptHint, acceptsFile, checkFiles, formatBytes } from './FileDropTargetBase';

function dropOn(element: Element, files: File[]) {
  fireEvent.drop(element, { dataTransfer: { files, types: ['Files'] } });
}

describe('file helpers', () => {
  it('matches accept rules like the browser', () => {
    expect(acceptsFile({ name: 'a.CSV', type: '' }, '.csv')).toBe(true);
    expect(acceptsFile({ name: 'a.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(acceptsFile({ name: 'a.pdf', type: 'application/pdf' }, '.csv,text/csv')).toBe(false);
  });

  it('formats sizes and hints', () => {
    expect([formatBytes(900), formatBytes(2048), formatBytes(5 * 1024 * 1024)]).toEqual(['900 B', '2 KB', '5 MB']);
    expect(acceptHint('.csv, .xlsx', 1024 * 1024)).toBe('CSV or XLSX · Up to 1 MB');
    expect(acceptHint(undefined, undefined)).toBe('');
  });

  it('splits files into accepted and a message', () => {
    const { ok, problem } = checkFiles([new File(['a'], 'a.csv'), new File(['12345'], 'b.csv')], {
      accept: '.csv',
      maxSize: 2,
    });
    expect(ok.map((file) => file.name)).toEqual(['a.csv']);
    expect(problem).toBe('b.csv is too large. Choose a file up to 2 B.');
  });
});

describe('FileDropTarget', () => {
  it('takes a dropped file and keeps only the first without allowMultiple', () => {
    const onChange = vi.fn();
    const { container } = render(<FileDropTarget fieldName="f" onChange={onChange} />);
    dropOn(container.querySelector('[data-slot="file-drop-target"]')!, [
      new File(['a'], 'a.csv'),
      new File(['b'], 'b.csv'),
    ]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.lastCall?.[0].value.map((item: { name: string }) => item.name)).toEqual(['a.csv']);
  });

  it('ignores drops while disabled', () => {
    const onChange = vi.fn();
    const { container } = render(<FileDropTarget fieldName="f" disabled onChange={onChange} />);
    dropOn(container.querySelector('[data-slot="file-drop-target"]')!, [new File(['a'], 'a.csv')]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens the picker from the whole box: the file input covers it', () => {
    render(<FileDropTarget fieldName="f" label="Drop CSV here" />);
    const input = screen.getByLabelText('Drop CSV here');
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveClass('absolute', 'inset-0');
  });

  it('uploads a dropped file when given `upload` and sends its id', async () => {
    const response = { error: null, message: 'File uploaded', data: { id: 'aiwfdoc_2', name: 'a.csv' } };
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify(response), { status: 200 }))),
    );
    const onChange = vi.fn();
    const { container } = render(
      <FileDropTarget fieldName="f" upload={{ href: '/aiWorkflow/documents/upload' }} onChange={onChange} />,
    );
    dropOn(container.querySelector('[data-slot="file-drop-target"]')!, [new File(['a'], 'a.csv')]);
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ valid: false });
    await waitFor(() =>
      expect(onChange.mock.lastCall?.[0]).toMatchObject({
        value: [{ name: 'a.csv', size: 1, type: '', id: 'aiwfdoc_2' }],
        valid: true,
      }),
    );
    vi.unstubAllGlobals();
  });

  it('reports invalid props', () => {
    const onError = vi.fn();
    render(<FileDropTarget fieldName="f" maxSize={0} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileDropTarget', path: '/maxSize' }));
  });
});
