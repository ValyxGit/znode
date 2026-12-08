import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Static } from '@sinclair/typebox';
import { ChoiceOptionRow } from '@/chat-session/molecules/ChoiceOptionRow';
import { ChoiceOptionTextRow } from '@/chat-session/molecules/ChoiceOptionTextRow';
import { ScopedSearchCheckboxList } from '@/chat-session/atoms/ScopedSearchCheckboxList';
import { agentChatCard } from '@/chat-session/atoms/ChatCardSurface/ChatCardSurface';
import { Button } from '@/primitives/button';
import { Checkbox } from '@/primitives/checkbox';
import { Input } from '@/primitives/input';
import { PillTabs } from '@/primitives/pill-tabs';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { cn } from '@/lib/utils';
import type { ItemGroupSchema, SelectableItemSchema } from '@/chat-session/protocol/schemas/common';
import {
  TabbedMultiSelectLlmPropsSchema,
  type TabbedMultiSelectProps,
  type TabbedMultiSelectDirtyPayload,
} from './TabbedMultiSelect.schema';

type SelectableItem = Static<typeof SelectableItemSchema>;
type ItemGroup = Static<typeof ItemGroupSchema>;

function resolveGroupMembers(group: ItemGroup, items: SelectableItem[]): SelectableItem[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return group.itemIds.map((id) => byId.get(id)).filter(Boolean) as SelectableItem[];
}

export function TabbedMultiSelect(props: TabbedMultiSelectProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    TabbedMultiSelectLlmPropsSchema,
    props,
    'TabbedMultiSelect',
    TabbedMultiSelectLlmPropsSchema,
    diagnostics,
  );

  const {
    title,
    tabs,
    items,
    groups = [],
    submitVariant = 'masterCard',
    searchPlaceholder = 'Search',
    allOptionLabel = 'All items',
    otherOptionLabel = 'Other',
    onAnswer,
    onOther,
    onDirtyChange,
    registerCommit,
  } = props;

  const id = useId();
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? 'items');
  const [segmentQuery, setSegmentQuery] = useState('');
  const [otherGroup, setOtherGroup] = useState('');
  const [groupError, setGroupError] = useState('');
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState('');
  const [other, setOther] = useState('');
  const [selected, setSelected] = useState(() => new Set<string>());

  const groupTabId = tabs.find((t) => t.id === 'groups')?.id ?? (groups.length > 0 ? tabs[1]?.id : undefined);
  const groupMode = Boolean(groupTabId && activeTabId === groupTabId);
  const masterCard = submitVariant === 'masterCard';

  const search = query.trim().toLowerCase();
  const matches = items.filter((item) => `${item.label} ${item.description ?? ''}`.toLowerCase().includes(search));
  const picked = items.filter((item) => selected.has(item.id));

  const groupOptions = useMemo(
    () =>
      groups.flatMap((group) => {
        const members = resolveGroupMembers(group, items);
        return members.length ? [{ group, members }] : [];
      }),
    [groups, items],
  );

  const groupMatches = groupOptions.filter(({ group }) =>
    group.label.toLowerCase().includes(segmentQuery.trim().toLowerCase()),
  );

  const listOptions = useMemo(
    () =>
      matches.map((item) => ({
        id: item.id,
        label: (
          <span className="min-w-0 break-words">
            <span className="block">{item.label}</span>
            {item.description ? (
              <span className="block text-p-xs text-muted-foreground">{item.description}</span>
            ) : null}
          </span>
        ),
        disabled: all,
      })),
    [all, matches],
  );

  const selectGroup = (entry: (typeof groupOptions)[number]) => {
    onAnswer(
      entry.members.map((m) => m.id),
      entry.group.label,
    );
  };

  const answerSelection = () => {
    if (all) {
      onAnswer(items.map((item) => item.id));
      return;
    }
    if (picked.length) onAnswer(picked.map((p) => p.id));
  };

  const commitState = useRef({
    groupMode,
    other,
    otherGroup,
    all,
    picked,
    groupOptions,
    items,
    onOther,
    onAnswer,
  });
  commitState.current = { groupMode, other, otherGroup, all, picked, groupOptions, items, onOther, onAnswer };

  const commitScope = useCallback(() => {
    const s = commitState.current;
    if (s.groupMode) {
      const name = s.otherGroup.trim().toLowerCase();
      if (!name) return;
      const exact = s.groupOptions.filter(({ group }) => group.label.toLowerCase() === name);
      if (exact.length === 1) {
        const entry = exact[0];
        s.onAnswer(
          entry.members.map((m) => m.id),
          entry.group.label,
        );
      }
      return;
    }
    if (s.other.trim()) s.onOther(s.other.trim());
    else if (s.all) s.onAnswer(s.items.map((item) => item.id));
    else if (s.picked.length) s.onAnswer(s.picked.map((p) => p.id));
  }, []);

  useEffect(() => {
    if (!masterCard || !registerCommit) return;
    return registerCommit(commitScope);
  }, [masterCard, registerCommit, commitScope]);

  const emitDirty = (next: Partial<TabbedMultiSelectDirtyPayload> = {}) => {
    if (!masterCard || !onDirtyChange) return;
    onDirtyChange({
      activeTabId: next.activeTabId ?? activeTabId,
      all: next.all ?? all,
      selectedIds: [...(next.selectedIds ?? selected)],
      other: next.other ?? other,
    });
  };

  return (
    <form
      aria-label={title ?? 'Multi-select'}
      className={masterCard ? 'flex flex-col gap-3' : cn(agentChatCard, 'space-y-3 p-4')}
      onSubmit={(event) => {
        event.preventDefault();
        if (masterCard) return;
        if (groupMode) {
          const name = otherGroup.trim().toLowerCase();
          if (!name) return;
          const exact = groupOptions.filter(({ group }) => group.label.toLowerCase() === name);
          if (exact.length === 1) selectGroup(exact[0]);
          else
            setGroupError(exact.length ? 'Choose a matching group from the list.' : 'No group found with that name.');
          return;
        }
        if (other.trim()) onOther(other.trim());
        else answerSelection();
      }}
    >
      {title ? <h3 className="text-p-md font-medium">{title}</h3> : null}
      <PillTabs<string>
        variant="control"
        compact
        tabs={tabs}
        activeTab={activeTabId}
        onChange={(tabId) => {
          setActiveTabId(tabId);
          emitDirty({ activeTabId: tabId });
        }}
      />
      <div className="h-50">
        {groupMode ? (
          <>
            <GroupSearchInput value={segmentQuery} placeholder={searchPlaceholder} onChange={setSegmentQuery} />
            <div className="h-full overflow-y-auto">
              {groupMatches.length ? (
                <ul className="space-y-1">
                  {groupMatches.map(({ group, members }) => (
                    <li key={group.id}>
                      <ChoiceOptionRow
                        variant="ghost"
                        label={group.label}
                        subLabel={`${members.length} items`}
                        onSelect={() => {
                          selectGroup({ group, members });
                          emitDirty({ other: group.label });
                        }}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-2 text-p-sm text-muted-foreground">
                  {groupOptions.length ? 'No groups match your search.' : 'No groups configured.'}
                </p>
              )}
            </div>
          </>
        ) : (
          <ScopedSearchCheckboxList
            searchValue={query}
            onSearchChange={setQuery}
            searchLabel="Search items"
            searchPlaceholder={searchPlaceholder}
            options={listOptions}
            selectedIds={all ? [] : [...selected]}
            onSelectedChange={(ids) => {
              setOther('');
              const next = new Set(ids);
              setSelected(next);
              emitDirty({ selectedIds: [...next], other: '' });
            }}
            allRow={
              <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-control px-2 text-p-sm font-normal hover:bg-neutral-50 dark:hover:bg-muted">
                <Checkbox
                  checked={all}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setOther('');
                    setAll(checked);
                    setSelected(new Set());
                    emitDirty({ all: checked, selectedIds: [], other: '' });
                  }}
                />
                {allOptionLabel}
              </label>
            }
            emptyMessage={items.length ? 'No items match your search.' : 'No items available.'}
          />
        )}
      </div>
      <ChoiceOptionTextRow
        label={groupMode ? `${otherOptionLabel} group` : otherOptionLabel}
        placeholder="Other"
        showDivider
        showSubmitButton={false}
        value={groupMode ? otherGroup : other}
        onChange={(value) => {
          if (groupMode) {
            setOtherGroup(value);
            setGroupError('');
            return;
          }
          setOther(value);
          if (value.trim()) {
            setAll(false);
            setSelected(new Set());
            emitDirty({ other: value, all: false, selectedIds: [] });
          } else {
            emitDirty({ other: value });
          }
        }}
      />
      <div className="flex min-h-9 items-center justify-end gap-3 pt-1">
        {groupMode && groupError ? (
          <p id={`${id}-group-error`} className="me-auto text-p-xs text-danger-600" role="alert">
            {groupError}
          </p>
        ) : null}
        {!groupMode && !all && picked.length > 0 ? (
          <span className="text-p-xs text-muted-foreground" role="status">
            {picked.length} selected
          </span>
        ) : null}
        {!masterCard && (!groupMode || otherGroup.trim()) ? (
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={!groupMode && !all && !picked.length && !other.trim()}
          >
            Submit
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function GroupSearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative mb-2">
      <Input
        type="search"
        aria-label="Search groups"
        className="h-9"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </div>
  );
}
