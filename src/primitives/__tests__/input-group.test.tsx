import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InputGroup, InputGroupInput } from '../input-group';

describe('InputGroup', () => {
  it('renders', () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Search" />
      </InputGroup>,
    );
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
  });
});
