import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tooltip, TooltipTrigger, TooltipContent } from '../Tooltip';

import { renderWithProviders } from '@/test-utils/render';

describe('Tooltip', () => {
  it('renders', () => {
    renderWithProviders(
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button">Hint</button>
        </TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>,
    );
    expect(screen.getByRole('button', { name: 'Hint' })).toBeInTheDocument();
  });
});
