import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SingleSelect } from './SingleSelect';

const options = [
  { value: 'q1', label: 'Q1 FY26' },
  { value: 'q2', label: 'Q2 FY26' },
];

describe('SingleSelect', () => {
  it('reports an invalid option through onError with its path, and renders the fallback', () => {
    const onError = vi.fn();
    render(
      <SingleSelect
        fieldName="period"
        label="Period"
        // @ts-expect-error each option needs a `value`
        options={[{ label: 'Q1 FY26' }]}
        onError={onError}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('“Period” couldn’t be shown.');
    expect(onError).toHaveBeenCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      componentChain: ['SingleSelect'],
      kind: 'props',
      path: '/options/0/value',
      message: 'Expected required property',
    });
  });

  it('restores an initial free-text value into the Other row', () => {
    render(<SingleSelect fieldName="period" options={options} allowOther value="FY25 full year" />);
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveValue('FY25 full year');
    for (const radio of screen.getAllByRole('radio')) expect(radio).toHaveAttribute('aria-checked', 'false');
  });

  it('ignores an initial value that is not an option when Other is off', () => {
    render(<SingleSelect fieldName="period" options={options} value="q9" />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).toHaveAttribute('aria-checked', 'false');
  });

  it('commits the Other text on Enter', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="period" options={options} allowOther onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'FY25{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'FY25', trigger: 'commit' }));
  });

  it('moves from an option to Other and back, always sending the full value', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="period" options={options} allowOther onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /Q1/ }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'H1');
    expect(screen.getByRole('radio', { name: /Q1/ })).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(screen.getByRole('radio', { name: /Q2/ }));
    expect(onChange.mock.calls.map(([event]) => event.value)).toEqual(['q1', 'H', 'H1', 'q2']);
  });

  it('shows the chosen radio option’s details and drops them when another option is picked', async () => {
    const onChange = vi.fn();
    render(
      <SingleSelect
        fieldName="list"
        appearance="radio"
        options={[
          { value: 'standard', label: 'Standard list', details: ['Amount mismatch'] },
          { value: 'retail', label: 'Retail' },
        ]}
        value="standard"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('list', { name: 'Standard list: details' })).toHaveTextContent('Amount mismatch');
    await userEvent.click(screen.getByRole('radio', { name: 'Retail' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'retail', trigger: 'commit' }));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('does not pick a disabled radio option', async () => {
    const onChange = vi.fn();
    render(
      <SingleSelect
        fieldName="s"
        appearance="radio"
        options={[...options, { value: 'q3', label: 'Q3 FY26', disabled: true }]}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Q3 FY26' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('narrows the options by label, description or value as the search box is typed in', async () => {
    render(
      <SingleSelect
        fieldName="customer"
        allowSearch
        options={[
          { value: 'adidas', label: 'Adidas India', description: 'BUY-1042' },
          { value: 'apex', label: 'Apex Retail', description: 'BUY-2210' },
        ]}
      />,
    );
    const search = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.type(search, '2210');
    expect(screen.getAllByRole('radio')).toHaveLength(1);
    await userEvent.clear(search);
    await userEvent.type(search, 'adid');
    expect(screen.getByRole('radio', { name: /Adidas India/ })).toBeInTheDocument();
    await userEvent.type(search, 'xyz');
    expect(screen.getByRole('status')).toHaveTextContent('No options match your search.');
  });
});
