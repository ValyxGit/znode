/**
 * PillTabs — compact inline pill-style tab cluster.
 *
 * Use for switching between sibling sub-views inside a page or panel
 * (e.g. Invoices / Credit Notes / Debit Notes inside Settings → Sales).
 * For full-width page-level navigation use `TabBar` instead.
 *
 * Usage:
 *   <PillTabs
 *     tabs={[
 *       { id: "tax-rates", label: "Tax Rates" },
 *       { id: "tds-tax",   label: "TDS Tax" },
 *     ]}
 *     activeTab={tab}
 *     onChange={setTab}
 *   />
 *
 * Each tab accepts an optional `Icon` component that receives an `active`
 * prop so the icon can colour-shift to match the active state.
 *
 * Motion: the active pill is a single absolutely-positioned element that
 * slides between tabs (mirrors the Sidebar active pill). First paint snaps
 * with `gsap.set`; subsequent moves animate.
 *
 * Width: tabs that don't fit scroll sideways inside the bar, and the active tab is brought into view.
 */

import { useEffect, useRef, useState, type ComponentType } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '@/lib/motion';

/** How much of the neighbouring tab stays visible beside the active one, to show that the bar scrolls. */
const PEEK = 32;

export interface PillTab<T extends string = string> {
  id: T;
  label: string;
  /** Optional icon, rendered to the left of the label. Receives `active`. */
  Icon?: ComponentType<{ active?: boolean }>;
  /** Optional count badge shown beside the label. */
  count?: number;
  /** Optional short text badge shown beside the label (e.g. "Soon", "Beta"). */
  badge?: string;
  /** When true, the tab can't be selected. */
  disabled?: boolean;
  /** Native tooltip shown on hover — useful for explaining a disabled state. */
  tooltip?: string;
}

export interface PillTabsBaseProps<T extends string = string> {
  tabs: PillTab<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  /** Extra classes on the outer container. */
  className?: string;
  /** When true, tabs stretch to fill the full container width equally. */
  stretch?: boolean;
  /** Use the compact spacing from small form-context segmented controls. */
  compact?: boolean;
  /**
   * "nav" (default) — active tab uses brand-500 (purple). Use for page/section navigation.
   * "control" — active tab uses neutral-800. Use for form-context segmented controls.
   */
  variant?: 'nav' | 'control';
  /** Id of the element that names the tab list. */
  labelledBy?: string;
}

function PillTabsBase<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className = '',
  stretch = false,
  compact = false,
  variant = 'nav',
  labelledBy,
}: PillTabsBaseProps<T>) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);
  const [pillReady, setPillReady] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const pill = pillRef.current;
    if (!wrapper || !pill) return;

    const activeBtn = wrapper.querySelector<HTMLElement>(`[data-pill-tab="${activeTab}"]`);
    if (!activeBtn) {
      gsap.to(pill, { autoAlpha: 0, duration: 0.15, ease: 'power2.out' });
      return;
    }

    const wRect = wrapper.getBoundingClientRect();
    const aRect = activeBtn.getBoundingClientRect();
    // The pill scrolls with the tabs, so its place is relative to the bar's content, not to its visible part.
    const targetX = aRect.left - wRect.left + wrapper.scrollLeft;
    const targetW = aRect.width;
    const targetH = aRect.height;
    const targetY = aRect.top - wRect.top;

    const before = aRect.left - PEEK - wRect.left;
    const after = aRect.right + PEEK - wRect.right;
    const scrollBy = before < 0 ? before : Math.min(before, Math.max(after, 0));
    const scrollLeft = wrapper.scrollLeft + scrollBy;

    if (!hasAnimatedRef.current || prefersReducedMotion()) {
      wrapper.scrollLeft = scrollLeft;
      gsap.set(pill, {
        x: targetX,
        y: targetY,
        width: targetW,
        height: targetH,
        autoAlpha: 1,
      });
      hasAnimatedRef.current = true;
      setPillReady(true);
    } else {
      gsap.to(wrapper, { scrollLeft, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(pill, {
        x: targetX,
        y: targetY,
        width: targetW,
        height: targetH,
        autoAlpha: 1,
        duration: 0.25,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [activeTab, tabs.length]);

  return (
    <div
      ref={wrapperRef}
      role="tablist"
      aria-labelledby={labelledBy}
      aria-orientation="horizontal"
      // Disabled tabs can't take focus, so the bar itself must, to stay scrollable by keyboard
      // (axe scrollable-region-focusable).
      tabIndex={tabs.every((tab) => tab.disabled) ? 0 : undefined}
      className={`relative bg-neutral-100 flex h-9 max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] gap-[4px] items-center p-[4px] rounded-segment ${stretch ? 'w-full' : 'w-fit'} ${className}`}
    >
      <div
        ref={pillRef}
        aria-hidden
        className="absolute top-0 left-0 rounded-control bg-white shadow-button pointer-events-none"
        style={{ opacity: pillReady ? undefined : 0 }}
      />
      {tabs.map(({ id, label, Icon, count, badge, disabled, tooltip }) => {
        const active = id === activeTab;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            data-pill-tab={id}
            aria-selected={active}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            title={tooltip}
            onClick={() => !disabled && onChange(id)}
            className={`
              relative z-[1] flex items-center justify-center ${compact ? 'gap-[4px]' : 'gap-[8px]'}
              ${compact ? 'px-[8px]' : 'px-[12px]'} h-7 py-[4px] rounded-control ${stretch ? 'flex-1' : 'shrink-0'}
              transition-colors duration-150 ease-out
              ${variant === 'control' ? 'text-p-sm leading-[20px]' : 'text-p-sm leading-[20px]'} text-center whitespace-nowrap
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1
              ${
                disabled
                  ? 'text-neutral-400 cursor-not-allowed'
                  : active
                    ? variant === 'control'
                      ? 'text-neutral-700 cursor-pointer'
                      : 'text-brand-500 cursor-pointer'
                    : 'text-subtle-foreground hover:text-neutral-700 cursor-pointer'
              }
            `}
            style={{ fontWeight: 500 }}
          >
            {Icon && <Icon active={active} />}
            {label}
            {badge && (
              <span
                className={`
                  text-p-sm leading-none px-[5px] py-[2px]
                  rounded-full uppercase tracking-wide
                  inline-flex items-center justify-center
                  ${disabled ? 'bg-neutral-200 text-neutral-500' : 'bg-brand-100 text-brand-600'}
                `}
                style={{ fontWeight: 600 }}
              >
                {badge}
              </span>
            )}
            {count !== undefined && (
              <span
                className={`
                  text-p-sm leading-none min-w-[18px] h-[18px] px-[5px]
                  rounded-full
                  inline-flex items-center justify-center
                  tabular-nums transition-colors
                  ${active ? 'bg-brand-100 text-brand-600' : 'bg-neutral-200 text-neutral-500'}
                `}
                style={{ fontWeight: 500 }}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export { PillTabsBase };
