import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VerificationCode } from './VerificationCode';

describe('VerificationCode', () => {
  it('sends each keystroke as input and commits on Enter and blur, once', async () => {
    const onChange = vi.fn();
    render(<VerificationCode fieldName="otp" label="Code" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Code' });
    await userEvent.type(input, '12');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '12', trigger: 'input' }));
    await userEvent.type(input, '{Enter}');
    await userEvent.tab();
    expect(onChange.mock.calls.filter(([event]) => event.trigger === 'commit')).toHaveLength(1);
  });

  it('checks digits when numeric', async () => {
    const onChange = vi.fn();
    render(<VerificationCode fieldName="otp" numeric onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Verification code' }), '12a');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Use digits only.' }] }),
    );
  });

  it('marks the code as sensitive and the challenge as host-supplied', () => {
    expect(JSON.stringify(VerificationCode.valueSchema)).toContain('"x-sensitive":true');
    expect(JSON.stringify(VerificationCode.propsSchema)).toContain('"x-host":true');
  });
});
