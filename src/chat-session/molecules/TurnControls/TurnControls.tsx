/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { useEffect, useId, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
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
  Task01Icon,
  Video01Icon,
} from '@hugeicons-pro/core-stroke-standard';
import { isTdsIsoDate, tdsDate, tdsLiveSourceNames, type TdsLiveSource } from '@/chat-session/domain';
import { DEFAULT_TIME_ZONE, localDateAt } from '@/lib/dateTime';
import { Button } from '@/primitives/button';
import { CardIcon } from '@/primitives/card-icon';
import { DateField } from '@/primitives/date-field';
import { Input } from '@/primitives/input';
import { Label } from '@/primitives/label';
import { cn } from '@/lib/utils';
import { tdsCard } from '@/chat-session/atoms/ChatCardSurface';

import {
  reconciliationFileTarget,
  FileDropTargetLabel as ReconciliationFileTargetLabel,
} from '@/chat-session/atoms/FileDropTarget';
import { ChatCardHeader as TdsCardHeader } from '@/chat-session/atoms/ChatCardHeader';
import { TdsConnectionCard, type TdsSavedPortalAccount } from '../../_internal/ConnectionCard';
import { selectTdsOptionByNumber, tdsNumberShortcutHint } from '../../_internal/optionShortcuts';
import { ChoiceOptionsList } from '@/chat-session/molecules/ChoiceOptionsList';

function getCompletedPeriods() {
  const today = localDateAt(new Date(), DEFAULT_TIME_ZONE);
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7)) - 1;
  const quarterStart = monthIndex - (monthIndex % 3);
  const isoDate = (month: number, day: number) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
  return [
    { label: 'Last month', start: isoDate(monthIndex - 1, 1), end: isoDate(monthIndex, 0) },
    { label: 'Last quarter', start: isoDate(quarterStart - 3, 1), end: isoDate(quarterStart, 0) },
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
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    function selectByNumber(event: KeyboardEvent) {
      if (formRef.current) selectTdsOptionByNumber(event, formRef.current);
    }

    document.addEventListener('keydown', selectByNumber);
    return () => document.removeEventListener('keydown', selectByNumber);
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
      className={cn(tdsCard, 'flex flex-col gap-3 space-y-0')}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!custom) return;
        const startDate = startField.current?.value;
        const endDate = endField.current?.value;
        if (!isTdsIsoDate(startDate) || !isTdsIsoDate(endDate)) {
          setError('Enter a valid start and end date.');
        } else if (endDate < startDate) {
          setError('End date must be on or after the start date.');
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
      <ChoiceOptionsList
        items={[
          ...periods.map(({ label, start, end }, index) => ({
            kind: 'preset' as const,
            id: `preset-${label}`,
            shortcut: index + 1,
            label,
            description: `${tdsDate(start)} – ${tdsDate(end)}`,
            onSelect: () => onConfirm(start, end),
          })),
          {
            kind: 'expandable' as const,
            id: 'custom',
            shortcut: periods.length + 1,
            label: 'Custom range',
            expanded: custom,
            panelId: `${id}-custom`,
            onToggle: () => {
              setCustom(!custom);
              setError('');
            },
            panel: (
              <>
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
                        setError('');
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
                        setError('');
                      }}
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    Use date range
                  </Button>
                </div>
              </>
            ),
          },
          ...(onOther
            ? [
                {
                  kind: 'text' as const,
                  id: 'other',
                  shortcut: periods.length + 2,
                  label: 'Other date range',
                  onSubmit: submitOther,
                },
              ]
            : []),
        ]}
        error={
          error ? (
            <p id={`${id}-error`} className="text-p-sm text-danger-600">
              {error}
            </p>
          ) : undefined
        }
      />
    </form>
  );
}

export function TdsToolStatus({
  children,
  state,
  id,
}: {
  children: string;
  state: 'working' | 'complete' | 'failed';
  id?: string;
}) {
  return (
    <p
      id={id}
      role={state === 'failed' ? 'alert' : 'status'}
      className={`flex items-start gap-2 text-p-xs ${state === 'failed' ? 'text-danger-600' : 'text-muted-foreground'}`}
    >
      <HugeiconsIcon
        icon={state === 'working' ? Loading03Icon : state === 'complete' ? CheckmarkCircle02Icon : AlertCircleIcon}
        size={16}
        strokeWidth={1.5}
        className={state === 'working' ? 'shrink-0 animate-spin motion-reduce:animate-none' : 'shrink-0'}
        aria-hidden="true"
      />
      {children}
    </p>
  );
}

export type TdsMilestone = {
  label: string;
  kind?: 'scope' | 'files' | 'comparison' | 'draft';
  state?: 'working' | 'complete' | 'failed' | 'stopped';
  steps?: string[];
  message?: string;
};

export function TdsTurnStepper({
  label,
  kind,
  steps,
  message,
  state = 'complete',
  onReplay,
  onViewBrowser,
}: TdsMilestone & {
  onReplay?: (trigger: HTMLButtonElement) => void;
  onViewBrowser?: (trigger: HTMLButtonElement) => void;
}) {
  const working = state === 'working';
  const browserAction = onViewBrowser ?? onReplay;
  const action = browserAction && (
    <Button
      type="button"
      variant="link"
      className="h-auto p-0 text-p-xs font-normal text-muted-foreground hover:text-brand-500 focus-visible:text-brand-500"
      onClick={(event) => browserAction(event.currentTarget)}
    >
      <HugeiconsIcon icon={Video01Icon} size={16} strokeWidth={1.5} aria-hidden="true" />
      {onViewBrowser ? 'View browser' : 'Watch replay'}
    </Button>
  );
  const icon =
    state === 'failed'
      ? AlertCircleIcon
      : state === 'stopped'
        ? CancelCircleIcon
        : kind === 'scope'
          ? Task01Icon
          : kind === 'files'
            ? FileValidationIcon
            : kind === 'comparison'
              ? Calculator01Icon
              : kind === 'draft'
                ? Edit02Icon
                : Brain01Icon;
  const row = (
    <>
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
      {working ? (
        <span role="status" className="t-chat-shimmer">
          {label}
        </span>
      ) : (
        label
      )}
    </>
  );
  const rowClass = 'flex w-fit max-w-full items-center gap-2 py-1 text-p-xs text-muted-foreground';

  return (
    <div className="relative pl-4">
      <HugeiconsIcon
        icon={CircleIcon}
        size={8}
        fill="currentColor"
        aria-hidden="true"
        className={`absolute left-0 top-2.5 ${working ? 'text-foreground' : state === 'failed' ? 'text-danger-500' : 'text-border'}`}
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
          <p aria-current={working ? 'step' : undefined} className={rowClass}>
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
          {count} {count === 1 ? 'record' : 'records'}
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
  preferredSource?: 'portal' | 'upload';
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
  const [method, setMethod] = useState<'portal' | 'upload' | null>(preferredSource ?? null);
  const card = useRef<HTMLElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const selectedStatement = method === 'upload' && Boolean(staged.statement);
  const [dropTarget, setDropTarget] = useState<TdsLiveSource | null>(null);
  const fileInputs = useRef<Partial<Record<TdsLiveSource, HTMLInputElement | null>>>({});
  const cardLabel = replace ? 'Replace Form 26AS' : 'Add Form 26AS';
  const signingIn = method === 'portal';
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
        title={signingIn ? 'Income Tax Portal sign-in' : cardLabel}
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
              aria-label={method ? 'Step 2 of 2' : 'Step 1 of 2'}
            >
              {method ? '2/2' : '1/2'}
            </span>
          </div>
        }
      />
      {(['deductions', 'statement'] as const)
        .filter((source) => current[source] && !sources.includes(source))
        .map((source) => (
          <p key={source} className="break-words text-p-xs text-muted-foreground">
            {tdsLiveSourceNames[source]}: {current[source]}
          </p>
        ))}
      <ul className="space-y-2">
        {sources.map((source) => {
          const isStatement = source === 'statement';
          const file = !isStatement || selectedStatement ? staged[source] : undefined;
          const error = !isStatement || method === 'upload' ? errors[source] : undefined;
          const currentName = current[source];
          const hasFile = Boolean(file || currentName);
          const addOnClick = !offerSampleStatement && isStatement && !hasFile;
          const showUpload = !isStatement || method === 'upload';
          return (
            <li
              key={source}
              className="space-y-2"
              onDragOver={(event) => {
                if (!event.dataTransfer.types.includes('Files')) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = uploading || !showUpload ? 'none' : 'copy';
                if (!uploading && showUpload) setDropTarget(source);
              }}
              onDragLeave={(event) => {
                if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
                setDropTarget(null);
              }}
              onDrop={(event) => {
                if (!event.dataTransfer.files.length) return;
                event.preventDefault();
                setDropTarget(null);
                if (!uploading && showUpload) onSelect(source, event.dataTransfer.files);
              }}
            >
              {!isStatement && <p className="text-p-sm font-medium">{tdsLiveSourceNames[source]}</p>}
              {isStatement && method !== 'upload' && !file && (
                <TdsConnectionCard
                  key={method === 'portal' ? 'portal' : 'choose'}
                  embedded
                  period={period}
                  disabled={Boolean(uploading)}
                  portalSelected={method === 'portal'}
                  savedAccounts={savedPortalAccounts}
                  preferredCredentialLabel={preferredCredentialLabel}
                  onSaveAccount={onSavePortalAccount}
                  onSelectPortal={() => {
                    setMethod('portal');
                    requestAnimationFrame(() => backButton.current?.focus());
                  }}
                  onConnect={onConnectStatement}
                  onUpload={() => {
                    setMethod('upload');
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
                  'min-w-0 flex-wrap items-center gap-2 rounded-control border border-border bg-background',
                  hasFile || showUpload ? 'flex' : 'hidden',
                  hasFile ? 'p-2' : 'border-dashed',
                  dropTarget === source && 'border-brand-500 bg-brand-50 dark:bg-muted',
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
                    hasFile ? 'min-h-8 px-2' : 'min-h-14 w-full px-3 py-2',
                    !showUpload && 'hidden',
                    uploading && 'pointer-events-none opacity-50',
                  )}
                >
                  <ReconciliationFileTargetLabel description={hasFile ? undefined : 'CSV up to 1 MB'}>
                    {hasFile ? 'Replace CSV' : addOnClick ? 'Drop CSV here or click to add' : 'Drop CSV here or browse'}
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
                      input.value = '';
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
                  {source === 'statement' && file.count === 0
                    ? 'CSV validated. The statement has no credit entries.'
                    : 'CSV validated'}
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
              (replace ? !sources.some((source) => staged[source]) : sources.some((source) => !staged[source]))
            }
            onClick={onConfirm}
          >
            {canCompare ? (replace ? 'Compare again' : 'Compare records') : 'Use statement'}
          </Button>
        </div>
      )}
    </section>
  );
}
