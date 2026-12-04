import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Dialog, DialogContent } from '../dialog';

import { renderWithProviders } from '@/test-utils/render';

describe('Dialog', () => {
  it('renders', () => {
    renderWithProviders(
      <Dialog open>
        <DialogContent>Modal</DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('Modal')).toBeInTheDocument();
  });
});
