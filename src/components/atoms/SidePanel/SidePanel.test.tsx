import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

const widthOf = (panel: HTMLElement) => panel.style.getPropertyValue('--side-panel-width');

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
    expect(widthOf(panel)).toBe('50%');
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

  it('covers the panel it is opened from, and goes back to it when closed', async () => {
    render(
      <Host>
        <Opener label="report">
          <Opener label="ledger.xlsx" />
        </Opener>
      </Host>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open report' }));
    const outer = screen.getByRole('region', { name: 'report' });
    const opener = screen.getByRole('button', { name: 'Open ledger.xlsx' });
    await userEvent.click(opener);

    const inner = screen.getByRole('region', { name: 'ledger.xlsx' });
    expect(inner.parentElement).toBe(outer);
    expect(inner).toHaveFocus();
    expect(opener.closest('[inert]')).not.toBeNull();
    // Only the outer panel has an edge to drag.
    expect(screen.getAllByRole('separator')).toHaveLength(1);

    // Esc closes only the inner one.
    await userEvent.keyboard('{Escape}');
    expect(inner).not.toBeInTheDocument();
    expect(outer).toBeInTheDocument();
    expect(opener.closest('[inert]')).toBeNull();
    expect(opener).toHaveFocus();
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
    expect(panel).toHaveClass('fixed');
    expect(widthOf(panel)).toBe('50%');
  });

  describe('resizing', () => {
    /** jsdom has no layout: a 1,000px parent, with the panel on its right taking the width it was given. */
    function openPanel() {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        const percent = Number(/([\d.]+)%/.exec(this.style.getPropertyValue('--side-panel-width'))?.[1] ?? 0);
        return new DOMRect(1000 - percent * 10, 0, percent * 10, 600);
      });
      HTMLElement.prototype.setPointerCapture = vi.fn();
      render(
        <Host>
          <SidePanel open onOpenChange={() => {}} label="a.csv">
            Rows
          </SidePanel>
        </Host>,
      );
      return {
        panel: screen.getByRole('region', { name: 'a.csv' }),
        handle: screen.getByRole('separator', { name: 'Resize panel' }),
      };
    }

    afterEach(() => {
      // The width is kept from one panel to the next: put it back to half.
      fireEvent.doubleClick(screen.getByRole('separator'));
      vi.restoreAllMocks();
    });

    // jsdom's PointerEvent has no clientX, which a MouseEvent of the same type has.
    const pointer = (handle: HTMLElement, type: string, clientX: number) =>
      fireEvent(handle, new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX }));

    it('follows the pointer, and leaves room for the panel and for the chat', () => {
      const { panel, handle } = openPanel();
      pointer(handle, 'pointermove', 300);
      expect(widthOf(panel)).toBe('50%'); // the button is not down

      pointer(handle, 'pointerdown', 502);
      pointer(handle, 'pointermove', 402);
      expect(widthOf(panel)).toContain('60%');
      expect(handle).toHaveAttribute('aria-valuenow', '60');
      pointer(handle, 'pointermove', 0);
      expect(widthOf(panel)).toContain('64%'); // 360px left for the chat
      pointer(handle, 'pointermove', 990);
      expect(widthOf(panel)).toContain('32%'); // 320px for the panel
      pointer(handle, 'pointerup', 990);
      pointer(handle, 'pointermove', 500);
      expect(widthOf(panel)).toContain('32%');
    });

    it('works from the keyboard, and double-click goes back to half', async () => {
      const { panel, handle } = openPanel();
      handle.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(widthOf(panel)).toContain('55%');
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      expect(widthOf(panel)).toContain('45%');
      await userEvent.keyboard('{End}');
      expect(widthOf(panel)).toContain('64%');
      await userEvent.keyboard('{Home}');
      expect(widthOf(panel)).toContain('32%');
      await userEvent.dblClick(handle);
      expect(widthOf(panel)).toBe('50%');
    });

    it('opens the next panel at the width the last one was given', async () => {
      const { handle } = openPanel();
      handle.focus();
      await userEvent.keyboard('{ArrowLeft}');
      cleanup();
      expect(widthOf(openPanel().panel)).toContain('55%');
    });
  });
});
