import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PillTabs } from '../pill-tabs';

describe('PillTabs', () => {
  it('renders', () => {
    render(<PillTabs tabs={[{ id: 'a', label: 'A' }]} activeTab="a" onChange={() => {}} />);
    expect(screen.getByRole('tab', { name: 'A' })).toBeInTheDocument();
  });
});
