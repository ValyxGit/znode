import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SingleSelect } from './SingleSelect';

const options = [
  { value: 'q1', label: 'Q1 FY26' },
  { value: 'q2', label: 'Q2 FY26' },
];

describe('SingleSelect', () => {
  it('reports an invalid option through onError with its path, and renders nothing', () => {
    const onError = vi.fn();
    const { container } = render(
      <SingleSelect
        fieldName="period"
        label="Period"
        // @ts-expect-error each option needs a `value`
        options={[{ label: 'Q1 FY26' }]}
        onError={onError}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith({
      fieldName: 'period',
      component: 'SingleSelect',
      componentChain: ['SingleSelect'],
      kind: 'props',
      path: '/options/0/value',
      message: '"options[0]" is missing the required "value".',
    });
  });

  it('restores an initial free-text value into the Other field', () => {
    render(<SingleSelect fieldName="period" options={options} allowOther value="FY25 full year" />);
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveValue('FY25 full year');
    expect(screen.getByRole('radio', { name: 'Other' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Q1 FY26' })).toHaveAttribute('aria-checked', 'false');
  });

  it('ignores an initial value that is not an option when Other is off', () => {
    render(<SingleSelect fieldName="period" options={options} value="q9" />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).toHaveAttribute('aria-checked', 'false');
  });

  it('commits the Other text on Enter', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="period" options={options} allowOther onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'FY25{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'FY25', trigger: 'commit' }));
  });

  it('moves from an option to Other and back, always sending the full value', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="period" options={options} allowOther onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /Q1/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'H1');
    expect(screen.getByRole('radio', { name: /Q1/ })).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(screen.getByRole('radio', { name: /Q2/ }));
    expect(onChange.mock.calls.map(([event]) => event.value)).toEqual(['q1', '', 'H', 'H1', 'H1', 'q2']);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('shows the Other field only while Other is picked, and keeps what was typed', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="period" options={options} allowOther required onChange={onChange} />);
    expect(screen.queryByRole('textbox')).toBeNull();
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '', trigger: 'input', valid: false }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'H1');
    await userEvent.click(screen.getByRole('radio', { name: 'Q1 FY26' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveValue('H1');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'H1', trigger: 'commit', valid: true }));
  });

  it('keeps focus in the list when arrow keys reach Other', async () => {
    render(<SingleSelect fieldName="period" options={options} allowOther value="q2" />);
    screen.getByRole('radio', { name: 'Q2 FY26' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Other' })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Other' })).toBeInTheDocument();
    await userEvent.keyboard('3');
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveFocus();
  });

  it('checks the entry against otherInputType', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="to" options={options} allowOther otherInputType="email" onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'priya');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Enter a valid email address.' }] }),
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), '@example.com');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'priya@example.com', valid: true }));
  });

  it('shows an arrow on no option, only a tick on the chosen one', () => {
    for (const appearance of ['list', 'cards'] as const) {
      const { container, unmount } = render(
        <SingleSelect fieldName="p" appearance={appearance} options={options} value="q1" />,
      );
      expect(container.querySelectorAll('[role="radio"] svg')).toHaveLength(1);
      expect(container.querySelector('[role="radio"][aria-checked="true"] svg')).not.toBeNull();
      unmount();
    }
  });

  it('accepts only a real date in a date field', async () => {
    const onChange = vi.fn();
    render(<SingleSelect fieldName="d" options={options} allowOther otherInputType="date" onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    const field = screen.getByRole('textbox', { name: 'Other' });
    await userEvent.type(field, 'soon');
    const issues = [{ path: '/', message: 'Enter a date as DD/MM/YYYY.' }];
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '', valid: false, issues }));
    await userEvent.clear(field);
    await userEvent.type(field, '15/01/2027');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '2027-01-15', valid: true }));
  });

  it('keeps Other available when an option also has the value "other", or a search finds nothing', async () => {
    render(
      <SingleSelect fieldName="c" allowSearch allowOther options={[{ value: 'other', label: 'Other customer' }]} />,
    );
    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByRole('status')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveFocus();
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
