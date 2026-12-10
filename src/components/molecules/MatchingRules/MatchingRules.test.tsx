import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MatchingRules } from './MatchingRules';

const columns = [
  { value: 'doc', label: 'Document Number' },
  { value: 'ref', label: 'Reference' },
];
const base = {
  fieldName: 'rules',
  leftLabel: 'Yours',
  rightLabel: 'Theirs',
  leftOptions: columns,
  rightOptions: columns,
};

describe('MatchingRules', () => {
  it('starts with one empty enabled rule and reports it as incomplete', async () => {
    const onChange = vi.fn();
    render(<MatchingRules {...base} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add rule' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([{ path: '/0/left', message: 'Rule 1: choose Yours.' }]),
      }),
    );
  });

  it('moves a rule down with the arrow key and keeps focus on its grip', async () => {
    const onChange = vi.fn();
    render(
      <MatchingRules
        {...base}
        value={[
          { value: 'a', enabled: true, left: 'doc', right: 'ref' },
          { value: 'b', enabled: true, left: 'ref', right: 'doc' },
        ]}
        onChange={onChange}
      />,
    );
    screen.getByRole('button', { name: 'Reorder Rule 1' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange.mock.lastCall?.[0].value.map((rule: { value: string }) => rule.value)).toEqual(['b', 'a']);
    expect(screen.getByText('Rule 1 moved to position 2 of 2.')).toBeInTheDocument();
  });

  it('stops adding at maxItems and gives new rules unused values', async () => {
    const onChange = vi.fn();
    render(
      <MatchingRules
        {...base}
        maxItems={2}
        value={[{ value: 'rule-2', enabled: true, left: 'doc', right: 'ref' }]}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Add rule' }));
    expect(onChange.mock.lastCall?.[0].value[1].value).toBe('rule-3');
    expect(screen.getByRole('button', { name: 'Add rule' })).toBeDisabled();
  });

  it('shows the confirmed rules as text with their status', () => {
    render(<MatchingRules {...base} readOnly value={[{ value: 'a', enabled: false, left: 'doc', right: 'ref' }]} />);
    expect(screen.getByRole('region', { name: 'Rule 1' })).toHaveTextContent('Inactive');
    expect(screen.getByText('Reference')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
