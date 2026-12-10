import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmailDraft } from './EmailDraft';

const draft = { to: ['a@b.co'], subject: 'Brief', message: 'Hello,\n\nThanks' };

describe('EmailDraft', () => {
  it('reports each missing part when required', () => {
    const onChange = vi.fn();
    render(<EmailDraft fieldName="e" required value={{ to: [], subject: '', message: '' }} onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Subject' }), { target: { value: 'Brief' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        valid: false,
        issues: [
          { path: '/to', message: 'Add a recipient.' },
          { path: '/message', message: 'Enter a message.' },
        ],
      }),
    );
  });

  it('sends plain-text messages back as HTML', () => {
    const onChange = vi.fn();
    render(<EmailDraft fieldName="e" value={draft} onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Subject' }), { target: { value: 'Brief 2' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: expect.objectContaining({ message: '<p>Hello,</p><p>Thanks</p>' }) }),
    );
  });

  it('applies a revision to the body and subject and clears the request', () => {
    const onChange = vi.fn();
    const props = { fieldName: 'e', value: { ...draft, improve: 'shorten' }, onChange };
    const { rerender } = render(<EmailDraft {...props} />);
    act(() => {
      rerender(<EmailDraft {...props} revision={{ id: 'r1', message: 'Short.', subject: 'Brief (short)' }} />);
    });
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveTextContent('Short.');
    expect(screen.getByRole('textbox', { name: 'Subject' })).toHaveValue('Brief (short)');
    const last = onChange.mock.lastCall?.[0];
    expect(last).toMatchObject({ trigger: 'commit', value: { subject: 'Brief (short)', message: '<p>Short.</p>' } });
    expect(last.value).not.toHaveProperty('improve');
  });

  it('needs no To line for a shared email', () => {
    const onChange = vi.fn();
    render(
      <EmailDraft
        fieldName="e"
        required
        value={{ to: [], subject: 'Hi', message: 'Hi {{name}}' }}
        variables={[{ value: 'name', label: 'Name' }]}
        recipients={[{ value: 'j', label: 'Juniper', email: 'j@b.co', values: { name: 'Juniper' } }]}
        onChange={onChange}
      />,
    );
    expect(screen.queryByRole('textbox', { name: 'To' })).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: 'Subject' }), { target: { value: 'Hello' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true }));
  });

  it('is an organism that marks host data', () => {
    expect(EmailDraft.tier).toBe('organism');
    const props = JSON.stringify(EmailDraft.propsSchema.properties);
    expect(props).toContain('"x-host":true');
    expect(JSON.stringify(EmailDraft.propsSchema.properties.recipients)).toContain('"x-host":true');
    expect(JSON.stringify(EmailDraft.propsSchema.properties.revision)).toContain('"x-host":true');
  });

  it('reports a recipient that is neither an email address nor one of the recipient roles', () => {
    const onChange = vi.fn();
    render(
      <EmailDraft
        fieldName="email"
        value={{ to: ['primary-billing', 'ops'], subject: 'Hi', message: 'Hello' }}
        recipientRoles={[{ value: 'primary-billing', label: 'Primary billing contact' }]}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Subject' }), { target: { value: 'Hi!' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/to/1', message: '"ops" is not one of the roles.' }] }),
    );
  });
});
