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
import { type ComponentType } from 'react';
export interface PillTab<T extends string = string> {
    id: T;
    label: string;
    /** Optional icon, rendered to the left of the label. Receives `active`. */
    Icon?: ComponentType<{
        active?: boolean;
    }>;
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
declare function PillTabsBase<T extends string = string>({ tabs, activeTab, onChange, className, stretch, compact, variant, labelledBy, }: PillTabsBaseProps<T>): import("react").JSX.Element;
export { PillTabsBase };
//# sourceMappingURL=PillTabsBase.d.ts.map