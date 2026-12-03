import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons-pro/core-stroke-standard";
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PanelPresenceContext } from "./panel-presence-context";
import { usePanelMotion } from "@/hooks/usePanelMotion";
import { Tooltip, TooltipTrigger, TooltipContent } from "./tooltip";

import {
  finishPanelExit,
  syncPanelPresence,
  type PanelPresenceState,
} from "@/lib/panelPresence";

const mountedPanels: HTMLDivElement[] = [];

interface SidePanelProps {
  /** Keep the owner mounted and pass open for an interruptible enter/exit. */
  open?: boolean;
  /** Called after the visual exit; never use this to commit a save/delete. */
  onExitComplete?: () => void;
  /** Panel title shown in the header */
  title: ReactNode;
  /** Called when overlay or Cancel01Icon button is clicked */
  onClose: () => void;
  /** Scrollable body content */
  children: ReactNode;
  /** Optional footer (Cancel/Save buttons etc.) */
  footer?: ReactNode;
  /** Panel width — defaults to 480. Accepts a responsive CSS width expression. */
  width?: number | string;
  /** Override body padding — defaults to "p-[16px]" */
  bodyClassName?: string;
  /** Extra header actions rendered to the left of the Cancel01Icon button */
  headerActions?: ReactNode;
  description?: ReactNode;
  headerContent?: ReactNode;
  /** Optional responsive layout classes for the header container. */
  headerClassName?: string;
  /** Semantic elevation class. Defaults to the drawer/overlay shadow. */
  shadowClassName?: string;
  /** Override footer layout — defaults to "flex items-center justify-end gap-[16px]" */
  footerClassName?: string;
  /**
   * Suppress the dark overlay for a nested panel or an explicitly non-modal
   * surface. Nested panels rely on the parent's overlay for outside-click
   * dismissal; non-modal owners provide their own close controls.
   */
  hideOverlay?: boolean;
  /** Whether assistive technology should treat the panel as modal. Defaults to true. */
  modal?: boolean;
  /** Restore focus to the opener when the panel unmounts. Defaults to true. */
  restoreFocusOnClose?: boolean;
  /**
   * Base z-index for the overlay; the panel sits at `baseZ + 1`. Defaults to
   * 200/201. Lower this when the panel should sit *below* other SidePanels
   * that may open on top of it (e.g. a wide editor panel whose own "Edit"
   * buttons open secondary panels — those need to paint above it).
   */
  baseZ?: number;
  /**
   * Opt-in comments-scope id. When set, the Comments feature's anchoring
   * treats this panel as a "scope" — clicks inside store this id on the
   * pin, and clicking the pin later re-opens the same panel automatically
   * (panels must also register an opener in CommentsContext for re-open
   * to work; see `useComments().registerScope`).
   */
  commentScopeId?: string;
}

/**
 * Shared right-side panel / drawer component.
 *
 * Layout (matches Figma spec):
 *   ┌──────────────────────────────┐
 *   │  Header  h-[52px] px-[16px]  │
 *   ├──────────────────────────────┤
 *   │  Body    flex-1 p-[16px]     │
 *   ├──────────────────────────────┤  ← only when footer provided
 *   │  Footer  px-[16px] py-[12px] │
 *   └──────────────────────────────┘
 */
export function SidePanel({
  open: requestedOpen = true,
  onExitComplete,
  ...props
}: SidePanelProps) {
  const boundary = useContext(PanelPresenceContext);
  const open = requestedOpen && (boundary?.open ?? true);
  const finishBoundary = boundary?.open === false ? boundary.onExitComplete : undefined;
  const [present, setPresent] = useState(open);
  // Render-phase adjustment avoids a blank frame when reopening after an exit.
  if (open && !present) setPresent(true);
  const completeExit = useCallback(() => {
    if (!open) {
      setPresent(false);
      onExitComplete?.();
      finishBoundary?.();
    }
  }, [open, onExitComplete, finishBoundary]);
  if (!present) return null;
  return (
    <PanelPresenceContext.Provider value={null}>
      <SidePanelSurface {...props} open={open} onExitComplete={completeExit} />
    </PanelPresenceContext.Provider>
  );
}

function SidePanelSurface({
  open = true,
  onExitComplete,
  title,
  onClose,
  children,
  footer,
  width = 480,
  bodyClassName = "p-[16px]",
  headerActions,
  description,
  headerContent,
  headerClassName,
  shadowClassName = "shadow-overlay",
  footerClassName,
  hideOverlay = false,
  modal = true,
  restoreFocusOnClose = true,
  baseZ = 200,
  commentScopeId,
}: SidePanelProps & { onExitComplete: () => void }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  usePanelMotion(panelRef, backdropRef, open, onExitComplete);

  // Keep a ref to the latest onClose so the Escape handler (set up once on
  // mount) always calls the current callback, even if the parent passes a
  // fresh inline arrow function on every render.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // a11y: dismiss on Escape, restore focus to opener, autofocus first focusable
  // ONE-TIME setup on mount. Re-running this effect on every render (e.g. when
  // the parent passes a new onClose reference) would steal focus from the user
  // back to the panel's first focusable on every keystroke.
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement;
    const panel = panelRef.current;
    if (panel) mountedPanels.push(panel);
    // Only autofocus text-type inputs and textareas — not selects, radios, checkboxes, or buttons
    const TEXT_INPUT_SELECTOR =
      'input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]):not([type="file"]), textarea';
    const body = panelRef.current?.querySelector<HTMLElement>(".overflow-y-auto");
    const bodyFocusable = body?.querySelector<HTMLElement>(TEXT_INPUT_SELECTOR);
    if (bodyFocusable) {
      // preventScroll: don't yank the panel body to wherever the first input
      // happens to be — that breaks the expected reading order when opening
      // (e.g. SettingsSalesPage scrolling past Signature/Rounding straight to
      // Invoice Number prefix). Focus is still set for keyboard users.
      bodyFocusable.focus({ preventScroll: true });
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || mountedPanels.at(-1) !== panel) return;
      // Radix descendants consume Escape first. In either case, keep the
      // event away from the page's window-level "go back" shortcut.
      e.stopPropagation();
      if (e.defaultPrevented || panel?.hasAttribute("inert")) return;
      e.preventDefault();
      onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const index = panel ? mountedPanels.indexOf(panel) : -1;
      if (index !== -1) mountedPanels.splice(index, 1);
      // Restore focus to opener (e.g. the button that opened the panel)
      const opener = previousFocus.current;
      if (restoreFocusOnClose)
        queueMicrotask(() => {
          const topPanel = mountedPanels.at(-1);
          // Switching editors must not steal focus from the newly opened panel.
          if (
            opener?.isConnected &&
            !opener.closest("[inert]") &&
            (!topPanel || topPanel.contains(opener))
          )
            opener.focus({ preventScroll: true });
        });
    };
  }, [restoreFocusOnClose]);

  return (
    <>
      {/* Overlay — suppressed when this panel is nested inside another panel
          that already provides the scrim, to avoid muddy double-darkening. */}
      {!hideOverlay && (
        <div
          ref={backdropRef}
          data-slot="side-panel-overlay"
          className="fixed inset-0 bg-[rgba(17,24,39,0.5)] backdrop-blur-[4px]"
          style={{ zIndex: baseZ }}
          onClick={open ? onClose : undefined}
          aria-hidden="true"
        />
      )}

      {/* Panel */}
      <div
        ref={panelRef}
        data-slot="side-panel-content"
        data-state={open ? "open" : "closed"}
        role="dialog"
        aria-modal={modal ? "true" : undefined}
        aria-labelledby={titleId}
        data-comment-scope={commentScopeId}
        className={`fixed right-0 top-0 flex h-full flex-col bg-background ${shadowClassName}`}
        style={{ width, zIndex: baseZ + 1 }}
      >
        {/* One header owns the title, supporting text and optional tabs. */}
        <div className="shrink-0 border-b border-border">
          <div
            className={`flex justify-between gap-4 px-4 ${description ? "items-start pt-4" : "h-13 items-center"} ${headerClassName ?? ""}`}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p id={titleId} className="text-p-md font-medium text-neutral-700">
                {title}
              </p>
              {description && (
                <p className="text-p-xs font-normal text-neutral-500">{description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {headerActions}
              <button
                onClick={onClose}
                aria-label="Close panel"
                className="text-neutral-500 hover:text-neutral-700 transition-colors cursor-pointer"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={20} />
              </button>
            </div>
          </div>
          {headerContent && <div className="mt-3">{headerContent}</div>}
        </div>

        {/* Body */}
        <div className={`flex-1 overflow-y-auto ${bodyClassName}`}>{children}</div>

        {/* Footer */}
        {footer && (
          <div
            className={`shrink-0 border-t border-border px-4 py-3 ${footerClassName || "flex items-center justify-end gap-4"}`}
          >
            {footer}
          </div>
        )}
      </div>
    </>
  );
}

/** Standard Cancel + FloppyDiskIcon footer buttons */
export function PanelFooter({
  onCancel,
  onSave,
  saveLabel = "Save",
  saveDisabled = false,
  saveDisabledReason,
}: {
  onCancel: () => void;
  onSave: () => void;
  saveLabel?: string;
  saveDisabled?: boolean;
  /** Optional reason shown in a tooltip when Save is disabled. */
  saveDisabledReason?: string;
}) {
  const saveBtn = (
    <button
      onClick={onSave}
      disabled={saveDisabled}
      className="px-3 h-8 bg-brand-600 border border-brand-600 rounded-control text-l-compact font-medium text-white hover:bg-brand-700 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {saveLabel}
    </button>
  );

  return (
    <>
      <button
        onClick={onCancel}
        className="px-3 h-8 bg-background border border-border rounded-control text-l-compact font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer shadow-control"
      >
        Cancel
      </button>
      {saveDisabled && saveDisabledReason ? (
        <Tooltip>
          {/* Wrap disabled button in span so pointer events still fire for the tooltip */}
          <TooltipTrigger asChild>
            <span className="inline-flex cursor-not-allowed">{saveBtn}</span>
          </TooltipTrigger>
          <TooltipContent side="top">{saveDisabledReason}</TooltipContent>
        </Tooltip>
      ) : (
        saveBtn
      )}
    </>
  );
}

/**
 * Put the condition INSIDE this boundary: <PanelPresence>{record && <Editor />}</PanelPresence>.
 * The editor keeps its last props while SidePanel exits, then unmounts. A new open
 * cycle gets fresh form state, even if the previous exit was interrupted.
 * One primary SidePanel per boundary; nested editors get their own boundary.
 */
export function PanelPresence({ children }: { children: ReactNode }) {
  const child = children === false || children === undefined || children === null ? null : children;
  const [stored, setStored] = useState<PanelPresenceState<ReactNode>>({
    child: null,
    open: false,
    cycle: 0,
  });
  const state = syncPanelPresence(stored, child);
  if (state !== stored) setStored(state);
  const onExitComplete = useCallback(() => {
    setStored((current) => finishPanelExit(current, state.cycle));
  }, [state.cycle]);
  const value = useMemo(() => ({ open: state.open, onExitComplete }), [state.open, onExitComplete]);
  if (state.child === null) return null;
  return (
    <PanelPresenceContext.Provider key={state.cycle} value={value}>
      {state.child}
    </PanelPresenceContext.Provider>
  );
}
