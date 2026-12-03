import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Brain01Icon,
  Calculator01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  CircleIcon,
  Edit02Icon,
  File01Icon,
  FileValidationIcon,
  Loading03Icon,
  Search01Icon,
  Task01Icon,
  Video01Icon,
} from "@hugeicons-pro/core-stroke-standard";
import {
  isTdsIsoDate,
  tdsDate,
  tdsLiveSourceNames,
  type TdsLiveSource,
  type TdsLiveScope,
} from "@/features/workflows/tds";
import type { Customer } from "@/features/customers";
import { resolveSegmentCustomers } from "@/features/customers/model/segments";
import { useCustomerSegments } from "@/features/customers/useCustomerSegments";
import { DEFAULT_TIME_ZONE, localDateAt } from "@/lib/dateTime";
import { Button } from "@/primitives/button";
import { CardIcon } from "@/primitives/card-icon";
import { Checkbox } from "@/primitives/checkbox";
import { DateField } from "@/primitives/date-field";
import { Input } from "@/primitives/input";
import { Kbd } from "@/primitives/kbd";
import { Label } from "@/primitives/label";
import { PillTabs } from "@/primitives/pill-tabs";
import { cn } from "@/primitives/utils";
import { agentChatCard } from "@/templates/AgentConversationLayout";
import {
  reconciliationFileTarget,
  ReconciliationFileTargetLabel,
} from "@/molecules/ReconciliationFileTarget";
import { TdsConnectionCard, type TdsSavedPortalAccount } from "./TdsConnectionCard";
import { selectTdsOptionByNumber, tdsNumberShortcutHint } from "./tdsOptionShortcuts";

export const tdsCard = `${agentChatCard} space-y-3 p-4`;

export function TdsCardHeader({
  title,
  icon,
  description,
  actions,
  id,
}: {
  title: string;
  icon?: typeof File01Icon;
  description?: ReactNode;
  actions?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <CardIcon icon={icon} />}
        <div className="min-w-0 self-center">
          <h2 id={id} className="break-words text-p-sm font-medium text-foreground">
            {title}
          </h2>
          {description && (
            <p className="break-words text-p-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {actions}
    </div>
  );
}

function TdsOtherOption({
  number,
  label,
  onAnswer,
}: {
  number: number;
  label: string;
  onAnswer: (answer: string) => void;
}) {
  const [answer, setAnswer] = useState("");

  function submit() {
    const value = answer.trim();
    if (!value) return;
    setAnswer("");
    onAnswer(value);
  }

  return (
    <>
      <hr className="border-border" />
      <div className="group flex min-w-0 items-center gap-3 rounded-control px-3 py-1 focus-within:bg-neutral-50 dark:focus-within:bg-muted">
        <Kbd aria-hidden="true">{number}</Kbd>
        <Input
          value={answer}
          aria-label={label}
          aria-keyshortcuts={String(number)}
          placeholder="Other"
          maxLength={1600}
          className="min-w-0 flex-1 border-transparent bg-transparent px-0 shadow-none placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-0"
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            submit();
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="primary"
          className="hidden group-focus-within:inline-flex"
          disabled={!answer.trim()}
          onClick={submit}
        >
          Submit
        </Button>
      </div>
    </>
  );
}

function getCompletedPeriods() {
  const today = localDateAt(new Date(), DEFAULT_TIME_ZONE);
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7)) - 1;
  const quarterStart = monthIndex - (monthIndex % 3);
  const isoDate = (month: number, day: number) =>
    new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
  return [
    { label: "Last month", start: isoDate(monthIndex - 1, 1), end: isoDate(monthIndex, 0) },
    { label: "Last quarter", start: isoDate(quarterStart - 3, 1), end: isoDate(quarterStart, 0) },
  ];
}

export function TdsDateRangeQuestion({
  onConfirm,
  onOther,
}: {
  onConfirm: (start: string, end: string) => void;
  onOther?: (answer: string) => void;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const startField = useRef<HTMLInputElement>(null);
  const endField = useRef<HTMLInputElement>(null);
  const [periods] = useState(getCompletedPeriods);
  const [custom, setCustom] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    function selectByNumber(event: KeyboardEvent) {
      if (formRef.current) selectTdsOptionByNumber(event, formRef.current);
    }

    document.addEventListener("keydown", selectByNumber);
    return () => document.removeEventListener("keydown", selectByNumber);
  }, []);

  function submitOther(answer: string) {
    const preset = periods.find((period) => period.label.toLowerCase() === answer.toLowerCase());
    if (preset) onConfirm(preset.start, preset.end);
    else onOther?.(answer);
  }

  return (
    <form
      ref={formRef}
      aria-label="Reconciliation date range"
      aria-describedby={error ? `${id}-shortcuts ${id}-error` : `${id}-shortcuts`}
      className={cn(tdsCard, "flex flex-col gap-3 space-y-0")}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!custom) return;
        const startDate = startField.current?.value;
        const endDate = endField.current?.value;
        if (!isTdsIsoDate(startDate) || !isTdsIsoDate(endDate)) {
          setError("Enter a valid start and end date.");
        } else if (endDate < startDate) {
          setError("End date must be on or after the start date.");
        } else {
          onConfirm(startDate, endDate);
        }
      }}
    >
      <TdsCardHeader
        title="Reconciliation period"
        actions={
          <span id={`${id}-shortcuts`} className="text-p-xs text-muted-foreground">
            {tdsNumberShortcutHint}
          </span>
        }
      />
      <div className="space-y-1">
        {periods.map(({ label, start, end }, index) => (
          <Button
            key={label}
            type="button"
            aria-keyshortcuts={String(index + 1)}
            className="h-auto min-h-10 w-full justify-between py-2 text-left text-p-sm font-normal"
            onClick={() => onConfirm(start, end)}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Kbd aria-hidden="true">{index + 1}</Kbd>
              <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 whitespace-normal">
                <span>{label}</span>
                <span className="text-muted-foreground">
                  {tdsDate(start)} – {tdsDate(end)}
                </span>
              </span>
            </span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
          </Button>
        ))}
        <Button
          type="button"
          aria-keyshortcuts="3"
          className="w-full justify-between text-p-sm font-normal aria-expanded:bg-neutral-100 dark:aria-expanded:bg-muted"
          aria-expanded={custom}
          aria-controls={`${id}-custom`}
          onClick={() => {
            setCustom(!custom);
            setError("");
          }}
        >
          <span className="flex items-center gap-3">
            <Kbd aria-hidden="true">3</Kbd>
            Custom range
          </span>
          <HugeiconsIcon
            icon={custom ? ArrowDown01Icon : ArrowRight01Icon}
            size={16}
            aria-hidden="true"
          />
        </Button>
        {onOther && <TdsOtherOption number={4} label="Other date range" onAnswer={submitOther} />}
      </div>
      <div id={`${id}-custom`} hidden={!custom} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-start`}>Start date</Label>
            <DateField
              ref={startField}
              id={`${id}-start`}
              calendarButtonLabel="Open start date calendar"
              max="9999-12-31"
              value={start}
              onChange={(value) => {
                setStart(value);
                setError("");
              }}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-end`}>End date</Label>
            <DateField
              ref={endField}
              id={`${id}-end`}
              calendarButtonLabel="Open end date calendar"
              max="9999-12-31"
              value={end}
              onChange={(value) => {
                setEnd(value);
                setError("");
              }}
              required
            />
          </div>
        </div>
        {error && (
          <p id={`${id}-error`} role="alert" className="text-p-sm text-danger-600">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            Use date range
          </Button>
        </div>
      </div>
    </form>
  );
}

export function TdsCustomerQuestion({
  customers,
  onAnswer,
  onOther,
}: {
  customers: Customer[];
  onAnswer: (selection: TdsLiveScope["customers"], segmentName?: string) => void;
  onOther: (answer: string) => void;
}) {
  const id = useId();
  const [segments] = useCustomerSegments();
  const [mode, setMode] = useState<"customers" | "segments">("customers");
  const [segmentQuery, setSegmentQuery] = useState("");
  const [otherSegment, setOtherSegment] = useState("");
  const [segmentError, setSegmentError] = useState("");
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState("");
  const [other, setOther] = useState("");
  const [selected, setSelected] = useState(() => new Set<string>());
  const search = query.trim().toLowerCase();
  const matches = customers.filter((customer) =>
    `${customer.name} ${customer.buyerId}`.toLowerCase().includes(search),
  );
  const picked = customers.filter((customer) => selected.has(customer.id));
  const hasCustomers = customers.length > 0;
  const segmentMode = mode === "segments";
  const segmentOptions = segmentMode
    ? segments.flatMap((segment) => {
        const members = resolveSegmentCustomers(segment, customers);
        return members?.length ? [{ segment, members }] : [];
      })
    : [];
  const segmentMatches = segmentOptions.filter(({ segment }) =>
    segment.name.toLowerCase().includes(segmentQuery.trim().toLowerCase()),
  );
  const selectSegment = ({ segment, members }: (typeof segmentOptions)[number]) =>
    onAnswer(
      members.map(({ name }) => name),
      segment.name,
    );

  return (
    <form
      aria-label="Reconciliation customers"
      className={tdsCard}
      onSubmit={(event) => {
        event.preventDefault();
        if (segmentMode) {
          const name = otherSegment.trim().toLowerCase();
          if (!name) return;
          const exact = segmentOptions.filter(({ segment }) => segment.name.toLowerCase() === name);
          if (exact.length === 1) selectSegment(exact[0]);
          else
            setSegmentError(
              exact.length
                ? "Choose a matching segment from the list."
                : "No segment found with that name.",
            );
          return;
        }
        if (other.trim()) onOther(other.trim());
        else if (all) onAnswer("all");
        else if (picked.length) {
          onAnswer(picked.map((customer) => customer.name));
        }
      }}
    >
      <PillTabs<"customers" | "segments">
        variant="control"
        compact
        tabs={[
          { id: "customers", label: "Customers" },
          { id: "segments", label: "Segments" },
        ]}
        activeTab={mode}
        onChange={setMode}
      />
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label={
            segmentMode ? "Search customer segments" : "Search customers by name or buyer ID"
          }
          className="h-9 ps-9"
          value={segmentMode ? segmentQuery : query}
          placeholder={
            segmentMode ? "Search customer segments" : "Search by customer name or buyer ID"
          }
          onChange={(event) => (segmentMode ? setSegmentQuery : setQuery)(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) event.preventDefault();
          }}
        />
      </div>
      <div className="h-50">
        {segmentMode ? (
          <div className="h-full overflow-y-auto">
            {segmentMatches.length ? (
              <ul aria-label="Matching customer segments" className="space-y-1">
                {segmentMatches.map(({ segment, members }) => (
                  <li key={segment.id}>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-auto min-h-9 w-full justify-between gap-3 whitespace-normal px-2 py-1 text-start text-p-sm font-normal"
                      onClick={() => selectSegment({ segment, members })}
                    >
                      <span className="min-w-0 break-words">
                        <span className="block">{segment.name}</span>
                        <span className="block text-p-xs text-muted-foreground">
                          {members.length} {members.length === 1 ? "customer" : "customers"}
                        </span>
                      </span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-2 text-p-sm text-muted-foreground">
                {segmentOptions.length
                  ? "No customer segments match your search."
                  : "No customer segments in this workspace."}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-control px-2 text-p-sm font-normal hover:bg-neutral-50 dark:hover:bg-muted">
              <Checkbox
                checked={all}
                onChange={(event) => {
                  setOther("");
                  setAll(event.currentTarget.checked);
                }}
              />
              All customers
            </label>
            <div className="h-40 overflow-y-auto">
              {hasCustomers ? (
                matches.length ? (
                  <ul aria-label="Matching customers" className="space-y-1">
                    {matches.map((customer) => (
                      <li key={customer.id}>
                        <label className="flex min-h-9 items-center gap-3 rounded-control px-2 py-1 text-p-sm font-normal has-[:enabled]:cursor-pointer has-[:enabled]:hover:bg-neutral-50 dark:has-[:enabled]:hover:bg-muted">
                          <Checkbox
                            disabled={all}
                            checked={all || selected.has(customer.id)}
                            onChange={(event) => {
                              const checked = event.currentTarget.checked;
                              setOther("");
                              setSelected((previous) => {
                                const next = new Set(previous);
                                if (checked) next.add(customer.id);
                                else next.delete(customer.id);
                                return next;
                              });
                            }}
                          />
                          <span className="min-w-0 break-words">
                            <span className="block">{customer.name}</span>
                            <span className="block text-p-xs text-muted-foreground">
                              {customer.buyerId}
                            </span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 text-p-sm text-muted-foreground">
                    No customers match your search.
                  </p>
                )
              ) : (
                <p className="px-2 text-p-sm text-muted-foreground">
                  No customers in this workspace.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-border pt-2">
        <Input
          aria-label={segmentMode ? "Other segment" : "Other customer"}
          aria-invalid={segmentMode && Boolean(segmentError) ? true : undefined}
          aria-describedby={segmentMode && segmentError ? `${id}-segment-error` : undefined}
          placeholder="Other"
          value={segmentMode ? otherSegment : other}
          maxLength={1600}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (segmentMode) {
              setOtherSegment(value);
              setSegmentError("");
              return;
            }
            setOther(value);
            if (!other.trim() && value.trim()) {
              setAll(false);
              setSelected(new Set());
            }
          }}
        />
      </div>
      <div className="flex min-h-9 items-center justify-end gap-3 pt-1">
        {segmentMode && segmentError && (
          <p id={`${id}-segment-error`} className="me-auto text-p-xs text-danger-600" role="alert">
            {segmentError}
          </p>
        )}
        {!segmentMode && !all && picked.length > 0 && (
          <span className="text-p-xs text-muted-foreground" role="status">
            {picked.length} selected
          </span>
        )}
        {(!segmentMode || otherSegment.trim()) && (
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={!segmentMode && !all && !picked.length && !other.trim()}
          >
            Submit
          </Button>
        )}
      </div>
    </form>
  );
}

export function TdsToolStatus({
  children,
  state,
  id,
}: {
  children: string;
  state: "working" | "complete" | "failed";
  id?: string;
}) {
  return (
    <p
      id={id}
      role={state === "failed" ? "alert" : "status"}
      className={`flex items-start gap-2 text-p-xs ${state === "failed" ? "text-danger-600" : "text-muted-foreground"}`}
    >
      <HugeiconsIcon
        icon={
          state === "working"
            ? Loading03Icon
            : state === "complete"
              ? CheckmarkCircle02Icon
              : AlertCircleIcon
        }
        size={16}
        strokeWidth={1.5}
        className={
          state === "working" ? "shrink-0 animate-spin motion-reduce:animate-none" : "shrink-0"
        }
        aria-hidden="true"
      />
      {children}
    </p>
  );
}

export type TdsMilestone = {
  label: string;
  kind?: "scope" | "files" | "comparison" | "draft";
  state?: "working" | "complete" | "failed" | "stopped";
  steps?: string[];
  message?: string;
};

export function TdsTurnStepper({
  label,
  kind,
  steps,
  message,
  state = "complete",
  onReplay,
  onViewBrowser,
}: TdsMilestone & {
  onReplay?: (trigger: HTMLButtonElement) => void;
  onViewBrowser?: (trigger: HTMLButtonElement) => void;
}) {
  const working = state === "working";
  const browserAction = onViewBrowser ?? onReplay;
  const action = browserAction && (
    <Button
      type="button"
      variant="link"
      className="h-auto p-0 text-p-xs font-normal text-muted-foreground hover:text-brand-500 focus-visible:text-brand-500"
      onClick={(event) => browserAction(event.currentTarget)}
    >
      <HugeiconsIcon icon={Video01Icon} size={16} strokeWidth={1.5} aria-hidden="true" />
      {onViewBrowser ? "View browser" : "Watch replay"}
    </Button>
  );
  const icon =
    state === "failed"
      ? AlertCircleIcon
      : state === "stopped"
        ? CancelCircleIcon
        : kind === "scope"
          ? Task01Icon
          : kind === "files"
            ? FileValidationIcon
            : kind === "comparison"
              ? Calculator01Icon
              : kind === "draft"
                ? Edit02Icon
                : Brain01Icon;
  const row = (
    <>
      <HugeiconsIcon
        icon={icon}
        size={16}
        strokeWidth={1.5}
        className="shrink-0"
        aria-hidden="true"
      />
      {working ? (
        <span role="status" className="t-chat-shimmer">
          {label}
        </span>
      ) : (
        label
      )}
    </>
  );
  const rowClass = "flex w-fit max-w-full items-center gap-2 py-1 text-p-xs text-muted-foreground";

  return (
    <div className="relative pl-4">
      <HugeiconsIcon
        icon={CircleIcon}
        size={8}
        fill="currentColor"
        aria-hidden="true"
        className={`absolute left-0 top-2.5 ${working ? "text-foreground" : state === "failed" ? "text-danger-500" : "text-border"}`}
      />
      {steps?.length ? (
        <details className="group w-fit max-w-full">
          <summary
            className={`${rowClass} cursor-pointer list-none rounded-control hover:text-foreground focus-visible:outline-brand-500 [&::-webkit-details-marker]:hidden`}
          >
            {row}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={14}
              strokeWidth={1.5}
              className="shrink-0 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ol aria-label={`${label} steps`} className="relative -ml-3 space-y-2 py-2 pl-3">
            {steps.map((step) => (
              <li
                key={step}
                className="relative flex items-start gap-2 text-p-xs text-muted-foreground before:absolute before:-left-3 before:-top-3 before:h-5 before:w-2.5 before:rounded-bl-chip before:border-b before:border-l before:border-border first:before:-top-2 first:before:h-4"
              >
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={16}
                  strokeWidth={1.5}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">{step}</span>
              </li>
            ))}
          </ol>
          {action}
        </details>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3">
          <p aria-current={working ? "step" : undefined} className={rowClass}>
            {row}
          </p>
          {action}
        </div>
      )}
      {message && (
        <p className="-ml-3 max-w-prose whitespace-pre-wrap break-words border-l border-border pb-2 pl-3 text-p-sm">
          {message}
        </p>
      )}
    </div>
  );
}

export function TdsFileReceipt({ name, count }: { name: string; count: number }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <CardIcon icon={File01Icon} />
      <span className="min-w-0">
        <span className="block break-words text-p-sm font-normal">{name}</span>
        <span className="block text-p-xs font-normal text-muted-foreground">
          {count} {count === 1 ? "record" : "records"}
        </span>
      </span>
    </span>
  );
}

export function TdsUploadQuestion({
  sources,
  staged,
  current,
  period,
  uploading,
  errors,
  canCompare,
  replace,
  savedPortalAccounts,
  preferredSource,
  preferredCredentialLabel,
  offerSampleStatement = false,
  onSavePortalAccount,
  onSelect,
  onAddStatement,
  onConnectStatement,
  onPreviewVerification,
  onRemove,
  onConfirm,
}: {
  sources: TdsLiveSource[];
  staged: Partial<Record<TdsLiveSource, { name: string; count: number }>>;
  current: Partial<Record<TdsLiveSource, string | undefined>>;
  period?: string;
  uploading: TdsLiveSource | null;
  errors: Partial<Record<TdsLiveSource, string>>;
  canCompare: boolean;
  replace?: boolean;
  savedPortalAccounts: readonly TdsSavedPortalAccount[];
  preferredSource?: "portal" | "upload";
  preferredCredentialLabel?: string;
  offerSampleStatement?: boolean;
  onSavePortalAccount: (account: TdsSavedPortalAccount) => void;
  onSelect: (source: TdsLiveSource, files: FileList) => void;
  onAddStatement: () => void;
  onConnectStatement: (credentialLabel?: string) => void;
  onPreviewVerification?: () => void;
  onRemove: (source: TdsLiveSource) => void;
  onConfirm: () => void;
}) {
  const id = useId();
  const [method, setMethod] = useState<"portal" | "upload" | null>(preferredSource ?? null);
  const card = useRef<HTMLElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const selectedStatement = method === "upload" && Boolean(staged.statement);
  const [dropTarget, setDropTarget] = useState<TdsLiveSource | null>(null);
  const fileInputs = useRef<Partial<Record<TdsLiveSource, HTMLInputElement | null>>>({});
  const cardLabel = replace ? "Replace Form 26AS" : "Add Form 26AS";
  const signingIn = method === "portal";
  return (
    <section
      ref={card}
      tabIndex={-1}
      className={tdsCard}
      aria-label={cardLabel}
      onKeyDown={(event) => {
        if (signingIn) selectTdsOptionByNumber(event.nativeEvent, event.currentTarget);
      }}
    >
      <TdsCardHeader
        title={signingIn ? "Income Tax Portal sign-in" : cardLabel}
        actions={
          <div className="flex items-center gap-2">
            {method && (
              <Button
                ref={backButton}
                type="button"
                size="icon-sm"
                aria-label="Back to statement options"
                disabled={Boolean(uploading)}
                onClick={() => {
                  setMethod(null);
                  requestAnimationFrame(() => card.current?.focus());
                }}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
              </Button>
            )}
            <span
              className="text-p-xs tabular-nums text-muted-foreground"
              aria-label={method ? "Step 2 of 2" : "Step 1 of 2"}
            >
              {method ? "2/2" : "1/2"}
            </span>
          </div>
        }
      />
      {(["deductions", "statement"] as const)
        .filter((source) => current[source] && !sources.includes(source))
        .map((source) => (
          <p key={source} className="break-words text-p-xs text-muted-foreground">
            {tdsLiveSourceNames[source]}: {current[source]}
          </p>
        ))}
      <ul className="space-y-2">
        {sources.map((source) => {
          const isStatement = source === "statement";
          const file = !isStatement || selectedStatement ? staged[source] : undefined;
          const error = !isStatement || method === "upload" ? errors[source] : undefined;
          const currentName = current[source];
          const hasFile = Boolean(file || currentName);
          const addOnClick = !offerSampleStatement && isStatement && !hasFile;
          const showUpload = !isStatement || method === "upload";
          return (
            <li
              key={source}
              className="space-y-2"
              onDragOver={(event) => {
                if (!event.dataTransfer.types.includes("Files")) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = uploading || !showUpload ? "none" : "copy";
                if (!uploading && showUpload) setDropTarget(source);
              }}
              onDragLeave={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  event.currentTarget.contains(event.relatedTarget)
                )
                  return;
                setDropTarget(null);
              }}
              onDrop={(event) => {
                if (!event.dataTransfer.files.length) return;
                event.preventDefault();
                setDropTarget(null);
                if (!uploading && showUpload) onSelect(source, event.dataTransfer.files);
              }}
            >
              {!isStatement && (
                <p className="text-p-sm font-medium">{tdsLiveSourceNames[source]}</p>
              )}
              {isStatement && method !== "upload" && !file && (
                <TdsConnectionCard
                  key={method === "portal" ? "portal" : "choose"}
                  embedded
                  period={period}
                  disabled={Boolean(uploading)}
                  portalSelected={method === "portal"}
                  savedAccounts={savedPortalAccounts}
                  preferredCredentialLabel={preferredCredentialLabel}
                  onSaveAccount={onSavePortalAccount}
                  onSelectPortal={() => {
                    setMethod("portal");
                    requestAnimationFrame(() => backButton.current?.focus());
                  }}
                  onConnect={onConnectStatement}
                  onUpload={() => {
                    setMethod("upload");
                    requestAnimationFrame(() => fileInputs.current.statement?.focus());
                  }}
                />
              )}
              {isStatement && signingIn && onPreviewVerification && (
                <Button type="button" variant="link" size="sm" onClick={onPreviewVerification}>
                  Try verification scenario
                </Button>
              )}
              <div
                className={cn(
                  "min-w-0 flex-wrap items-center gap-2 rounded-control border border-border bg-background",
                  hasFile || showUpload ? "flex" : "hidden",
                  hasFile ? "p-2" : "border-dashed",
                  dropTarget === source && "border-brand-500 bg-brand-50 dark:bg-muted",
                )}
              >
                {file ? (
                  <div className="min-w-0 flex-1">
                    <TdsFileReceipt {...file} />
                  </div>
                ) : currentName ? (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <CardIcon icon={File01Icon} />
                    <p className="min-w-0 break-words text-p-sm">
                      {currentName} · <span className="text-muted-foreground">Currently used</span>
                    </p>
                  </div>
                ) : null}
                <label
                  className={cn(
                    reconciliationFileTarget,
                    hasFile ? "min-h-8 px-2" : "min-h-14 w-full px-3 py-2",
                    !showUpload && "hidden",
                    uploading && "pointer-events-none opacity-50",
                  )}
                >
                  <ReconciliationFileTargetLabel
                    description={hasFile ? undefined : "CSV up to 1 MB"}
                  >
                    {hasFile
                      ? "Replace CSV"
                      : addOnClick
                        ? "Drop CSV here or click to add"
                        : "Drop CSV here or browse"}
                  </ReconciliationFileTargetLabel>
                  <Input
                    ref={(element) => {
                      fileInputs.current[source] = element;
                    }}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    type="file"
                    accept=".csv,text/csv"
                    disabled={Boolean(uploading)}
                    aria-label={`Upload ${tdsLiveSourceNames[source]}`}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-${source}-error` : undefined}
                    onClick={(event) => {
                      if (!addOnClick) return;
                      event.preventDefault();
                      onAddStatement();
                    }}
                    onChange={(event) => {
                      const input = event.currentTarget;
                      if (input.files?.length) onSelect(source, input.files);
                      input.value = "";
                    }}
                  />
                </label>
                {file && (
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label={`Remove ${file.name} from ${tdsLiveSourceNames[source]}`}
                    disabled={Boolean(uploading)}
                    onClick={() => {
                      onRemove(source);
                      if (showUpload) fileInputs.current[source]?.focus();
                      else backButton.current?.focus();
                    }}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={16} aria-hidden="true" />
                  </Button>
                )}
              </div>
              {offerSampleStatement && isStatement && showUpload && !hasFile && !uploading && (
                <Button type="button" size="sm" variant="secondary" onClick={onAddStatement}>
                  Use sample statement
                </Button>
              )}
              {uploading === source ? (
                <TdsToolStatus state="working">Validating CSV…</TdsToolStatus>
              ) : error ? (
                <TdsToolStatus id={`${id}-${source}-error`} state="failed">
                  {file ? `${error} ${file.name} is still selected.` : error}
                </TdsToolStatus>
              ) : file ? (
                <TdsToolStatus state="complete">
                  {source === "statement" && file.count === 0
                    ? "CSV validated. The statement has no credit entries."
                    : "CSV validated"}
                </TdsToolStatus>
              ) : null}
            </li>
          );
        })}
      </ul>
      {selectedStatement && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="primary"
            disabled={
              Boolean(uploading) ||
              (replace
                ? !sources.some((source) => staged[source])
                : sources.some((source) => !staged[source]))
            }
            onClick={onConfirm}
          >
            {canCompare ? (replace ? "Compare again" : "Compare records") : "Use statement"}
          </Button>
        </div>
      )}
    </section>
  );
}
