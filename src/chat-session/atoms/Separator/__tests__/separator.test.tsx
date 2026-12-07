import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Separator } from '../Separator';

describe('Separator', () => {
  it('renders', () => {
    render(<Separator />);
    expect(document.querySelector('[data-slot="separator-root"]')).toBeTruthy();
  });
});
