import { useState, type ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SidePanel, SidePanelContainer } from './SidePanel';

/** A host: a chat column and, beside it in the same parent, whatever panel is open. */
function Host({ children }: { children: ReactNode }) {
  const [parent, setParent] = useState<HTMLElement | null>(null);
  return (
    <div data-testid="parent" ref={setParent}>
      <div data-testid="chat">
        <SidePanelContainer container={parent}>{children}</SidePanelContainer>
      </div>
    </div>
  );
}

function Opener({ label, children }: { label: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open {label}</button>
      <SidePanel open={open} onOpenChange={setOpen} label={label}>
        {children}
      </SidePanel>
    </>
  );
}

describe('SidePanel', () => {
  it('opens beside the chat, in the host’s parent, and leaves the chat usable', async () => {
    render(
      <Host>
        <Opener label="ledger.xlsx">Rows</Opener>
      </Host>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open ledger.xlsx' }));
    const panel = screen.getByRole('region', { name: 'ledger.xlsx' });
    expect(panel.parentElement).toBe(screen.getByTestId('parent'));
    expect(panel).toHaveClass('w-1/2');
    expect(panel).not.toHaveClass('fixed');
    expect(panel).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
    // A modal would hide the chat from assistive technology.
    expect(screen.getByRole('button', { name: 'Open ledger.xlsx' })).toBeEnabled();
  });

  it('takes any component, whose events reach the one that put it there', () => {
    const onChange = vi.fn();
    render(
      <Host>
        <SidePanel open onOpenChange={() => {}} label="Details">
          <input aria-label="Note" onChange={(event) => onChange(event.currentTarget.value)} />
        </SidePanel>
      </Host>,
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'Paid' } });
    expect(onChange).toHaveBeenCalledWith('Paid');
  });

  it('keeps one panel open per parent', async () => {
    render(
      <Host>
        <Opener label="a.csv" />
        <Opener label="b.csv" />
      </Host>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open a.csv' }));
    await userEvent.click(screen.getByRole('button', { name: 'Open b.csv' }));
    expect(screen.queryByRole('region', { name: 'a.csv' })).toBeNull();
    expect(screen.getByRole('region', { name: 'b.csv' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Open a.csv' }));
    expect(screen.getAllByRole('region')).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'a.csv' })).toBeInTheDocument();
  });

  it('closes with its button or Esc, and gives focus back', async () => {
    render(
      <Host>
        <Opener label="a.csv" />
      </Host>,
    );
    const opener = screen.getByRole('button', { name: 'Open a.csv' });
    await userEvent.click(opener);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('region')).toBeNull();
    expect(opener).toHaveFocus();

    await userEvent.click(opener);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('leaves Esc to content that uses it', async () => {
    render(
      <Host>
        <Opener label="a.csv">
          <input aria-label="Cell" onKeyDown={(event) => event.key === 'Escape' && event.preventDefault()} />
        </Opener>
      </Host>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open a.csv' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Cell' }), '{Escape}');
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  it('takes half the window without a host container', () => {
    render(
      <SidePanel open onOpenChange={() => {}} label="a.csv">
        Rows
      </SidePanel>,
    );
    const panel = screen.getByRole('region', { name: 'a.csv' });
    expect(panel.parentElement).toBe(document.body);
    expect(panel).toHaveClass('fixed', 'w-1/2');
  });
});
