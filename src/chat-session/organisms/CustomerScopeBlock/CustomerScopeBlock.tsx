/* eslint-disable jsx-a11y/label-has-associated-control */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons-pro/core-stroke-standard';
import { ChoiceOptionRow } from '../../molecules/ChoiceOptionRow';
import { ChoiceOptionTextRow } from '../../molecules/ChoiceOptionTextRow';
import type { Customer, Segment, TdsLiveScope } from '@/chat-session/domain';
import { resolveSegmentCustomers } from '@/chat-session/domain';
import { Button } from '@/primitives/button';
import { Checkbox } from '@/primitives/checkbox';
import { Input } from '@/primitives/input';
import { PillTabs } from '@/primitives/pill-tabs';
import { tdsCard } from '@/chat-session/atoms/ChatCardSurface';

export type CustomerScopeSubmitVariant = 'inline' | 'masterCard';

export function CustomerScopeBlock({
  blockId: _blockId,
  customers,
  segments: segmentsProp = [],
  submitVariant = 'inline',
  onAnswer,
  onOther,
  onDirtyChange,
  registerCommit,
}: {
  blockId?: string;
  customers: Customer[];
  segments?: Segment[];
  /** `masterCard`: hide inline submit; parent `ChatInteractionCard` owns submit + journal. */
  submitVariant?: CustomerScopeSubmitVariant;
  onAnswer: (selection: TdsLiveScope['customers'], segmentName?: string) => void;
  onOther: (answer: string) => void;
  /** Parent master card wires card-level submit (zoolander `ChangeJournal`). */
  registerCommit?: (commit: () => void) => void | (() => void);
  onDirtyChange?: (payload: {
    mode: 'customers' | 'segments';
    all: boolean;
    selectedIds: string[];
    other: string;
    otherSegment: string;
  }) => void;
}) {
  const id = useId();
  const segments = segmentsProp;
  const [mode, setMode] = useState<'customers' | 'segments'>('customers');
  const [segmentQuery, setSegmentQuery] = useState('');
  const [otherSegment, setOtherSegment] = useState('');
  const [segmentError, setSegmentError] = useState('');
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState('');
  const [other, setOther] = useState('');
  const [selected, setSelected] = useState(() => new Set<string>());
  const search = query.trim().toLowerCase();
  const matches = customers.filter((customer) => `${customer.name} ${customer.buyerId}`.toLowerCase().includes(search));
  const picked = customers.filter((customer) => selected.has(customer.id));
  const hasCustomers = customers.length > 0;
  const segmentMode = mode === 'segments';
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

  const masterCard = submitVariant === 'masterCard';

  const commitState = useRef({
    segmentMode,
    other,
    otherSegment,
    all,
    picked,
    segmentOptions,
    selectSegment,
    onOther,
    onAnswer,
  });
  commitState.current = {
    segmentMode,
    other,
    otherSegment,
    all,
    picked,
    segmentOptions,
    selectSegment,
    onOther,
    onAnswer,
  };

  const commitScope = useCallback(() => {
    const s = commitState.current;
    if (s.segmentMode) {
      const name = s.otherSegment.trim().toLowerCase();
      if (!name) return;
      const exact = s.segmentOptions.filter(({ segment }) => segment.name.toLowerCase() === name);
      if (exact.length === 1) s.selectSegment(exact[0]);
      return;
    }
    if (s.other.trim()) s.onOther(s.other.trim());
    else if (s.all) s.onAnswer('all');
    else if (s.picked.length) s.onAnswer(s.picked.map((customer) => customer.name));
  }, []);

  useEffect(() => {
    if (!masterCard || !registerCommit) return;
    return registerCommit(commitScope);
  }, [masterCard, registerCommit, commitScope]);

  const emitDirty = (
    next: Partial<{
      all: boolean;
      selected: Set<string>;
      other: string;
      otherSegment: string;
      mode: 'customers' | 'segments';
    }> = {},
  ) => {
    if (!masterCard || !onDirtyChange) return;
    const modeVal = next.mode ?? mode;
    const allVal = next.all ?? all;
    const selectedVal = next.selected ?? selected;
    const otherVal = next.other ?? other;
    const otherSegmentVal = next.otherSegment ?? otherSegment;
    onDirtyChange({
      mode: modeVal,
      all: allVal,
      selectedIds: [...selectedVal],
      other: otherVal,
      otherSegment: otherSegmentVal,
    });
  };

  return (
    <form
      aria-label="Reconciliation customers"
      className={masterCard ? 'flex flex-col gap-3' : tdsCard}
      onSubmit={(event) => {
        event.preventDefault();
        if (masterCard) return;
        if (segmentMode) {
          const name = otherSegment.trim().toLowerCase();
          if (!name) return;
          const exact = segmentOptions.filter(({ segment }) => segment.name.toLowerCase() === name);
          if (exact.length === 1) selectSegment(exact[0]);
          else
            setSegmentError(
              exact.length ? 'Choose a matching segment from the list.' : 'No segment found with that name.',
            );
          return;
        }
        if (other.trim()) onOther(other.trim());
        else if (all) onAnswer('all');
        else if (picked.length) {
          onAnswer(picked.map((customer) => customer.name));
        }
      }}
    >
      <PillTabs<'customers' | 'segments'>
        variant="control"
        compact
        tabs={[
          { id: 'customers', label: 'Customers' },
          { id: 'segments', label: 'Segments' },
        ]}
        activeTab={mode}
        onChange={(tab) => {
          setMode(tab);
          emitDirty({ mode: tab });
        }}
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
          aria-label={segmentMode ? 'Search customer segments' : 'Search customers by name or buyer ID'}
          className="h-9 ps-9"
          value={segmentMode ? segmentQuery : query}
          placeholder={segmentMode ? 'Search customer segments' : 'Search by customer name or buyer ID'}
          onChange={(event) => (segmentMode ? setSegmentQuery : setQuery)(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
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
                    <ChoiceOptionRow
                      variant="ghost"
                      label={segment.name}
                      subLabel={`${members.length} ${members.length === 1 ? 'customer' : 'customers'}`}
                      onSelect={() => {
                        selectSegment({ segment, members });
                        emitDirty({ mode: 'segments', otherSegment: segment.name });
                      }}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-2 text-p-sm text-muted-foreground">
                {segmentOptions.length
                  ? 'No customer segments match your search.'
                  : 'No customer segments in this workspace.'}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-control px-2 text-p-sm font-normal hover:bg-neutral-50 dark:hover:bg-muted">
              <Checkbox
                checked={all}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setOther('');
                  setAll(checked);
                  setSelected(new Set());
                  emitDirty({ all: checked, selected: new Set(), other: '' });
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
                              setOther('');
                              setSelected((previous) => {
                                const next = new Set(previous);
                                if (checked) next.add(customer.id);
                                else next.delete(customer.id);
                                emitDirty({ selected: next, other: '' });
                                return next;
                              });
                            }}
                          />
                          <span className="min-w-0 break-words">
                            <span className="block">{customer.name}</span>
                            <span className="block text-p-xs text-muted-foreground">{customer.buyerId}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 text-p-sm text-muted-foreground">No customers match your search.</p>
                )
              ) : (
                <p className="px-2 text-p-sm text-muted-foreground">No customers in this workspace.</p>
              )}
            </div>
          </div>
        )}
      </div>
      <ChoiceOptionTextRow
        label={segmentMode ? 'Other segment' : 'Other customer'}
        placeholder="Other"
        showDivider
        showSubmitButton={false}
        value={segmentMode ? otherSegment : other}
        onChange={(value) => {
          if (segmentMode) {
            setOtherSegment(value);
            setSegmentError('');
            emitDirty({ otherSegment: value });
            return;
          }
          setOther(value);
          if (!other.trim() && value.trim()) {
            setAll(false);
            setSelected(new Set());
            emitDirty({ other: value, all: false, selected: new Set() });
          } else {
            emitDirty({ other: value });
          }
        }}
      />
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
        {!masterCard && (!segmentMode || otherSegment.trim()) && (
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
