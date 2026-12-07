import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Select, SelectTrigger, SelectContent, SelectItem } from '../Select';

import { renderWithProviders } from '@/test-utils/render';

describe('Select', () => {
  it('renders', () => {
    renderWithProviders(
      <Select>
        <SelectTrigger aria-label="Pick">Pick</SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByLabelText('Pick')).toBeInTheDocument();
  });
});
