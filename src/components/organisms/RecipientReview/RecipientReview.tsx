import { useId, useState } from 'react';
import { InputBase } from '@/components/atoms/Input';
import { DataTableBase, type DataTableColumn, type DataTableRow } from '@/components/molecules/DataTable';
import { FilterMenu } from '@/components/molecules/FilterMenu';
import { FieldFrame, defineComponent } from '@/contract';
import { RecipientReviewPropsSchema, RecipientReviewValueSchema, recipientReviewMeta } from './RecipientReview.schema';

/** Confirm the recipients of an action: tick, search and filter by status. Never sends. */
export const RecipientReview = defineComponent({
  name: 'RecipientReview',
  tier: 'organism',
  category: 'field',
  propsSchema: RecipientReviewPropsSchema,
  valueSchema: RecipientReviewValueSchema,
  meta: recipientReviewMeta,
  isEmpty: (value) => value.length === 0,
  render: function RecipientReviewView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      allowSearch = true,
      searchPlaceholder = 'Search recipients',
      allStatusesLabel = 'All statuses',
      countLabel = '{count} selected',
      columnLabels = {},
    } = props;
    const id = useId();
    const [selected, setSelected] = useState<string[]>(() =>
      options.filter((option) => props.value?.includes(option.value)).map((option) => option.value),
    );
    const [query, setQuery] = useState('');
    const statuses = [
      ...new Set(options.map((option) => option.status).filter((status): status is string => !!status)),
    ];
    const [kept, setKept] = useState<string[]>(statuses);

    function commit(next: string[]) {
      // Keep the options' order.
      const ordered = options.filter((option) => next.includes(option.value)).map((option) => option.value);
      setSelected(ordered);
      ctx.emit(ordered, 'commit');
    }

    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const visible = options.filter(
      (option) =>
        (!option.status || kept.includes(option.status)) &&
        words.every((word) => [option.label, option.email, option.group].join(' ').toLowerCase().includes(word)),
    );

    const columns: DataTableColumn[] = [
      { key: 'recipient', label: columnLabels.recipient ?? 'Recipient' },
      ...(options.some((option) => option.group)
        ? [{ key: 'group', label: columnLabels.group ?? 'Group', align: 'end' as const }]
        : []),
      ...(statuses.length ? [{ key: 'status', label: columnLabels.status ?? 'Status' }] : []),
    ];
    const rows: DataTableRow[] = visible.map((option) => ({
      value: option.value,
      cells: {
        recipient: { text: option.label, ...(option.email && { description: option.email }) },
        group: option.group ?? '',
        status: option.status ?? '',
      },
    }));
    const selectedSet = new Set(selected);

    return (
      // Figma "Recipient review dialog" body; the dialog, its title and its buttons are the host's.
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        end={
          <p role="status" className="text-p-xs text-muted-foreground">
            {countLabel.replace('{count}', String(selected.length))}
          </p>
        }
      >
        {(allowSearch || statuses.length > 0) && (
          <div className="flex min-w-0 items-start gap-2">
            {allowSearch && (
              <div className="min-w-0 flex-1">
                <InputBase
                  type="search"
                  className="h-8"
                  value={query}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  disabled={disabled}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </div>
            )}
            {statuses.length > 0 && (
              <FilterMenu
                {...ctx.child<string[]>('status', setKept)}
                label={columnLabels.status ?? 'Status'}
                options={statuses.map((status) => ({ value: status, label: status }))}
                allLabel={allStatusesLabel}
                searchPlaceholder="Search statuses"
                disabled={disabled}
              />
            )}
          </div>
        )}
        <DataTableBase
          density="compact"
          columns={columns}
          rows={rows}
          emptyMessage="No matching recipients"
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={description ? `${id}-description` : undefined}
          selection={{
            selected: selectedSet,
            highlight: true,
            disabled,
            readOnly,
            allLabel: 'Select all shown recipients',
            rowLabel: (row) => `Include ${options.find((option) => option.value === row.value)?.label ?? row.value}`,
            onToggle: (value, checked) =>
              commit(checked ? [...selected, value] : selected.filter((item) => item !== value)),
            onToggleAll: (checked) => {
              const shown = new Set(visible.map((option) => option.value));
              commit(checked ? [...selected, ...shown] : selected.filter((item) => !shown.has(item)));
            },
          }}
        />
      </FieldFrame>
    );
  },
});
