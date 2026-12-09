import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmailDraft } from './EmailDraft';

const recipientOptions = [{ value: 'a', label: 'A' }];

describe('EmailDraft', () => {
  it('fills a partial initial value', () => {
    const onChange = vi.fn();
    render(
      <EmailDraft
        fieldName="e"
        recipientOptions={recipientOptions}
        value={{ recipient: 'a', subject: 'Hi', message: '' }}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Body' } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: { recipient: 'a', subject: 'Hi', message: 'Body' }, valid: true }),
    );
  });

  it('flags a recipient that is not an option', () => {
    const onChange = vi.fn();
    render(
      <EmailDraft
        fieldName="e"
        recipientOptions={recipientOptions}
        value={{ recipient: 'zzz', subject: '', message: '' }}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'x' } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        valid: false,
        issues: [{ path: '/recipient', message: 'Choose one of the listed contacts.' }],
      }),
    );
  });

  it('reports the old `draft` prop', () => {
    const onError = vi.fn();
    // @ts-expect-error `draft` was renamed to `value`
    render(<EmailDraft fieldName="e" recipientOptions={recipientOptions} draft={{}} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'EmailDraft', kind: 'props' }));
  });
});
