import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShimmerText } from '../ShimmerText';

describe('ShimmerText', () => {
  it('renders', () => {
    render(<ShimmerText>Loading</ShimmerText>);
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });
});
