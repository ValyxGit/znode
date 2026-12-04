import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollArea } from '../scroll-area';

describe('ScrollArea', () => {
  it('renders', () => {
    render(<ScrollArea>Scroll content</ScrollArea>);
    expect(screen.getByText('Scroll content')).toBeInTheDocument();
  });
});
