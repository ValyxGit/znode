import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Disclosure } from '../Disclosure';

describe('Disclosure', () => {
  it('renders', () => {
    render(<Disclosure summary="Summary">Details</Disclosure>);
    expect(screen.getByText('Summary')).toBeInTheDocument();
  });
});
