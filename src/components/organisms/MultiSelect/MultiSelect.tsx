import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { InputBase } from '@/components/atoms/Input';
import { PillTabsBase } from '@/components/atoms/PillTabs';
import { CheckboxList } from '@/components/molecules/CheckboxList';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  MultiSelectPropsSchema,
  MultiSelectValueSchema,
  multiSelectMeta,
  type MultiSelectValue,
} from './MultiSelect.schema';

type Tab = 'options' | 'groups';

function sameSet(a: string[], b: string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

/** Pick any number of options from a long list, directly or by group, with an optional free-text "Other". */
export const MultiSelect = defineComponent({
  name: 'MultiSelect',
  tier: 'organism',
  category: 'field',
  propsSchema: MultiSelectPropsSchema,
  valueSchema: MultiSelectValueSchema,
  meta: multiSelectMeta,
  isEmpty: (value) => value.selected.length === 0 && !value.other?.trim(),
  validateValue: (value, { options }): ValueIssue[] =>
    value.selected
      .filter((selected) => !options.some((option) => option.value === selected))
      .map((selected) => ({ path: '/selected', message: `"${selected}" is not one of the options.` })),
  render: function MultiSelectView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      groups = [],
      optionsTabLabel = 'Items',
      groupsTabLabel = 'Groups',
      searchPlaceholder = 'Search…',
      groupSearchPlaceholder,
      allowSelectAll = true,
      selectAllLabel = 'Select all',
      allowOther = false,
      otherLabel = 'Other',
      otherPlaceholder = 'Other',
      showCount = true,
    } = props;
    const id = useId();
    const [tab, setTab] = useState<Tab>('options');
    const [selected, setSelected] = useState<string[]>(() =>
      options.filter((option) => props.value?.selected.includes(option.value)).map((option) => option.value),
    );
    const [other, setOther] = useState(props.value?.other ?? '');
    // Bumped when a group replaces the selection, so the checklist remounts with the new value.
    const [listKey, setListKey] = useState(0);
    const [groupQuery, setGroupQuery] = useState('');

    function emit(next: { selected?: string[]; other?: string }, trigger: 'input' | 'commit') {
      const nextSelected = next.selected ?? selected;
      const nextOther = next.other ?? other;
      const value: MultiSelectValue = { selected: nextSelected };
      if (nextOther.trim()) value.other = nextOther;
      ctx.emit(value, trigger);
    }

    const list = ctx.child<string[]>('selected', (values, event) => {
      setSelected(values);
      emit({ selected: values }, event.trigger);
    });

    const visibleGroups = groups.filter((group) => group.label.toLowerCase().includes(groupQuery.trim().toLowerCase()));
    const groupItems: ChoiceListItem[] = visibleGroups.map((group) => {
      const members = options.filter((option) => group.members.includes(option.value)).map((option) => option.value);
      return {
        kind: 'preset',
        id: group.value,
        label: group.label,
        hint: group.description ?? `${members.length} ${members.length === 1 ? 'item' : 'items'}`,
        disabled: members.length === 0,
        selected: members.length > 0 && sameSet(members, selected),
        onSelect: () => {
          setSelected(members);
          setListKey((key) => key + 1);
          setTab('options');
          emit({ selected: members }, 'commit');
        },
      };
    });

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {groups.length > 0 && (
          <PillTabsBase<Tab>
            variant="control"
            compact
            labelledBy={label ? `${id}-label` : undefined}
            activeTab={tab}
            tabs={[
              { id: 'options', label: optionsTabLabel },
              { id: 'groups', label: groupsTabLabel, disabled },
            ]}
            onChange={setTab}
          />
        )}
        {/* Both tabs share one fixed 251px region (search + list), so "Other" stays put (Figma "Multi-select list"). */}
        <div className="space-y-2">
          <div className="h-[251px]">
            <div
              hidden={tab !== 'options'}
              className="[&_[data-slot=checkbox-list-options]]:h-[203px] [&_[data-slot=checkbox-list-options]]:max-h-none"
            >
              <CheckboxList
                key={listKey}
                {...list}
                options={options}
                value={selected}
                searchable
                searchPlaceholder={searchPlaceholder}
                allowSelectAll={allowSelectAll}
                selectAllLabel={selectAllLabel}
                disabled={disabled}
                readOnly={readOnly}
              />
            </div>
            {tab === 'groups' && (
              <div className="space-y-[11px]">
                <div className="relative">
                  <HugeiconsIcon
                    icon={Search01Icon}
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <InputBase
                    type="search"
                    aria-label={`Search ${groupsTabLabel.toLowerCase()}`}
                    className="ps-9"
                    value={groupQuery}
                    placeholder={groupSearchPlaceholder ?? `Search ${groupsTabLabel.toLowerCase()}`}
                    onChange={(event) => setGroupQuery(event.currentTarget.value)}
                  />
                </div>
                {groupItems.length ? (
                  <div className="h-[203px] overflow-y-auto">
                    <ChoiceOptionsList
                      selectable
                      bleed={false}
                      chevrons={false}
                      items={groupItems}
                      labelledBy={label ? `${id}-label` : undefined}
                      disabled={disabled}
                      readOnly={readOnly}
                    />
                  </div>
                ) : (
                  <p className="px-2 text-p-sm text-muted-foreground">No groups match your search.</p>
                )}
              </div>
            )}
          </div>
          {allowOther && (
            <>
              <hr className="border-border" />
              <InputBase
                aria-label={otherLabel}
                className="h-8 placeholder:text-neutral-500"
                value={other}
                placeholder={otherPlaceholder}
                maxLength={1600}
                disabled={disabled}
                readOnly={readOnly}
                onChange={(event) => {
                  const text = event.currentTarget.value;
                  setOther(text);
                  emit({ other: text }, 'input');
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing || !other.trim()) return;
                  event.preventDefault();
                  emit({ other }, 'commit');
                }}
              />
            </>
          )}
        </div>
        {showCount && (
          <p role="status" className="text-end text-p-xs text-muted-foreground empty:hidden">
            {selected.length > 0 ? `${selected.length} selected` : ''}
          </p>
        )}
      </FieldFrame>
    );
  },
});
