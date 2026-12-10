import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StepList } from './StepList';

describe('StepList', () => {
  it('numbers the steps in order without reading the numbers twice', () => {
    render(<StepList steps={[{ label: 'First' }, { label: 'Second', description: 'Later' }]} />);
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveTextContent('2SecondLater');
    expect(items[1].querySelector('[aria-hidden="true"]')).toHaveTextContent('2');
  });

  it('names a folding list after its label, or counts the steps', () => {
    render(<StepList collapsible steps={[{ label: 'First' }, { label: 'Second' }]} />);
    expect(screen.getByRole('list', { name: '2 steps' })).toBeInTheDocument();
  });
});
