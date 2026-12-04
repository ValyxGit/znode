import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatCardSurface } from '../ChatCardSurface';

describe('ChatCardSurface', () => {
  it('renders', () => {
    render(<ChatCardSurface>Inner</ChatCardSurface>);
    expect(screen.getByText('Inner')).toBeInTheDocument();
  });
});
