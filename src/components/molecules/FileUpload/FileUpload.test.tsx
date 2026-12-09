import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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
