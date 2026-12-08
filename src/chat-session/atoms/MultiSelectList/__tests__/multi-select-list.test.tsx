import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MultiSelectList } from '../MultiSelectList';

describe('MultiSelectList', () => {
  it('renders options', () => {
    render(
      <MultiSelectList
        aria-label="Options"
        options={[
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ]}
        selectedIds={['b']}
        onSelectedChange={() => {}}
      />,
    );
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('throws when required LLM props are missing', () => {
    expect(() =>
      render(
        <MultiSelectList
          aria-label="Options"
          options={[{ id: 'a', label: 'Alpha' }]}
          selectedIds={['b']}
          onSelectedChange={() => {}}
        />,
      ),
    ).not.toThrow();
    expect(() =>
      render(
        // @ts-expect-error invalid props for runtime validation
        <MultiSelectList options={[{ id: 'a', label: 'Alpha' }]} onSelectedChange={() => {}} />,
      ),
    ).toThrow(/\[MultiSelectList\]/);
  });
});
