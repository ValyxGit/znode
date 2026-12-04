import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from '../dropdown-menu';

import { renderWithProviders } from '@/test-utils/render';

describe('DropdownMenu', () => {
  it('renders', () => {
    renderWithProviders(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>Item</DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(screen.getByText('Open')).toBeInTheDocument();
  });
});
