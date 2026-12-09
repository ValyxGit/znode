import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload, acceptsFile, formatBytes } from './FileUpload';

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
    drop(screen.getByLabelText('File', { selector: 'input' }), [new File(['b'], 'b.csv')]);
    expect(onChange.mock.lastCall?.[0].value.map((f: { name: string }) => f.name)).toEqual(['b.csv']);
  });
});
