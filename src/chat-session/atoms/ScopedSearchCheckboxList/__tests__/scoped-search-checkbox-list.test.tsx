import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScopedSearchCheckboxList } from '../ScopedSearchCheckboxList';

describe('ScopedSearchCheckboxList', () => {
  it('renders search and options', () => {
    render(
      <ScopedSearchCheckboxList
        searchValue=""
        options={[{ id: 'a', label: 'Alpha' }]}
        selectedIds={[]}
        onSearchChange={() => {}}
        onSelectedChange={() => {}}
      />,
    );
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });

  it('throws when searchValue is missing', () => {
    expect(() =>
      render(
        // @ts-expect-error invalid props for runtime validation
        <ScopedSearchCheckboxList
          options={[]}
          selectedIds={[]}
          onSearchChange={() => {}}
          onSelectedChange={() => {}}
        />,
      ),
    ).toThrow(/\[ScopedSearchCheckboxList\]/);
  });
});
