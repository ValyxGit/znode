import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AlertDialog, AlertDialogContent } from '../AlertDialog';

import { renderWithProviders } from '@/test-utils/render';

describe('AlertDialog', () => {
  it('renders', () => {
    renderWithProviders(
      <AlertDialog open>
        <AlertDialogContent>Body</AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
  });
});
