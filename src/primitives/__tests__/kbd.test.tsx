import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Kbd } from '../kbd';

describe('Kbd', () => {
  it('renders', () => {
    render(<Kbd>1</Kbd>);
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
