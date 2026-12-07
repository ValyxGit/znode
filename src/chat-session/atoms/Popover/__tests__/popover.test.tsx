import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Popover, PopoverTrigger, PopoverContent } from '../Popover';

import { renderWithProviders } from '@/test-utils/render';

describe('Popover', () => {
  it('renders', () => {
    renderWithProviders(
      <Popover>
        <PopoverTrigger>Toggle</PopoverTrigger>
        <PopoverContent>Pop</PopoverContent>
      </Popover>,
    );
    expect(screen.getByText('Toggle')).toBeInTheDocument();
  });
});
