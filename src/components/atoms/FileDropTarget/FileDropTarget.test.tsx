import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileDropTarget } from './FileDropTarget';

describe('FileDropTarget', () => {
  it('shows the label and description', () => {
    render(<FileDropTarget label="Drop files" description="PDF only" />);
    expect(screen.getByText('Drop files')).toBeInTheDocument();
    expect(screen.getByText('PDF only')).toBeInTheDocument();
  });

  it('reports an empty label', () => {
    const onError = vi.fn();
    render(<FileDropTarget label="" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileDropTarget', path: '/label' }));
  });
});
