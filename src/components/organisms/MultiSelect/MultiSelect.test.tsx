import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MultiSelect } from './MultiSelect';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];

describe('MultiSelect', () => {
  it('sends the checklist change under its own fieldName and component', async () => {
    const onChange = vi.fn();
    render(<MultiSelect fieldName="m" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fieldName: 'm', component: 'MultiSelect', value: { selected: ['b'] } }),
    );
  });

  it('ignores group members that are not options', async () => {
    const onChange = vi.fn();
    render(
      <MultiSelect
        fieldName="m"
        options={options}
        groups={[{ value: 'g', label: 'G', members: ['a', 'zzz'] }]}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Groups' }));
    await userEvent.click(screen.getByRole('radio', { name: /G/ }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: { selected: ['a'] } }));
  });

  it('counts "Other" text as an answer for `required`', async () => {
    const onChange = vi.fn();
    render(<MultiSelect fieldName="m" options={options} required allowOther onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: /Other/ }), 'x');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true }));
  });
});
