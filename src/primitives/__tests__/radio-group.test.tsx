import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RadioGroup } from '../radio-group';

describe('RadioGroup', () => {
  it('renders', () => {
    render(<RadioGroup label="Pick" value="a" onChange={() => {}} options={[{ value: 'a', label: 'A' }]} />);
    expect(screen.getByRole('radio', { name: 'A' })).toBeChecked();
  });
});
