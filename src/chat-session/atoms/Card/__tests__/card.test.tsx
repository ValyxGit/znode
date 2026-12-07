import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardContent } from '../Card';

describe('Card', () => {
  it('renders', () => {
    render(
      <Card>
        <CardContent>Card body</CardContent>
      </Card>,
    );
    expect(screen.getByText('Card body')).toBeInTheDocument();
  });
});
