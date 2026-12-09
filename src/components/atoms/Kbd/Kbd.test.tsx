import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('renders a kbd element', () => {
    render(<Kbd label="Esc" />);
    expect(screen.getByText('Esc').tagName).toBe('KBD');
  });

  it('reports a missing label', () => {
    const onError = vi.fn();
    // @ts-expect-error label is required
    render(<Kbd onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'Kbd', path: '/label' }));
  });
});
