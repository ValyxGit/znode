import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConnectionForm } from './ConnectionForm';

describe('ConnectionForm', () => {
  it('reports a missing password for new credentials', async () => {
    const onChange = vi.fn();
    render(<ConnectionForm fieldName="c" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Username'), 'u');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/password', message: 'Enter a password.' }] }),
    );
  });

  it('shows and hides the password', async () => {
    render(<ConnectionForm fieldName="c" />);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  });

  it('marks the password as sensitive and the saved credentials as host-supplied', () => {
    const schema = JSON.stringify(ConnectionForm.propsSchema);
    expect(schema).toContain('"x-host":true');
    expect(JSON.stringify(ConnectionForm.valueSchema)).toContain('"x-sensitive":true');
  });
});
