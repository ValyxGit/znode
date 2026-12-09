import { HugeiconsIcon } from '@hugeicons/react';
import { Download01Icon, PencilEdit02Icon, Search01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { SummaryMetricsBase } from '@/components/atoms/SummaryMetrics';
import { DataTableBase, cellText, type DataTableRow } from '@/components/molecules/DataTable';
import { FilterMenu } from '@/components/molecules/FilterMenu';
import { FieldFrame, defineComponent } from '@/contract';
import {
  ResultsTablePropsSchema,
  ResultsTableValueSchema,
  resultsTableMeta,
  type ResultsTableValue,
} from './ResultsTable.schema';

function distinct(rows: DataTableRow[], column: string): string[] {
  return [...new Set(rows.map((row) => cellText(row.cells[column])).filter(Boolean))];
}

/** Matches when every word of the query appears somewhere in the row. */
export function matchesSearch(row: DataTableRow, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = Object.values(row.cells).map(cellText).join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
}

/** A report with totals, search, column filters and a table. Never submits. */
export const ResultsTable = defineComponent({
  name: 'ResultsTable',
  tier: 'organism',
  category: 'field',
  propsSchema: ResultsTablePropsSchema,
  valueSchema: ResultsTableValueSchema,
  meta: resultsTableMeta,
  isEmpty: () => false,
  render: function ResultsTableView({ props, ctx }) {
    const {
      label,
      description,
      disabled,
      readOnly,
      metrics,
      columns,
      rows,
      allowSearch = true,
      searchPlaceholder = 'Search',
      filters = [],
      allowOpenRow = false,
      allowEdit = false,
      downloadUrl,
      emptyMessage = 'No matching results',
      maxHeight,
    } = props;
    const id = useId();
    const [value, setValue] = useState<ResultsTableValue>(() => ({
      search: props.value?.search ?? '',
      filters: props.value?.filters ?? {},
      ...(props.value?.row && { row: props.value.row }),
      ...(props.value?.action && { action: props.value.action }),
    }));

    function update(patch: Partial<ResultsTableValue>, trigger: 'input' | 'commit') {
      const next = { ...value, ...patch };
      setValue(next);
      ctx.emit(next, trigger);
    }

    const filterFor = new Map(filters.map((filter) => [filter.column, filter]));
    const visible = rows.filter(
      (row) =>
        matchesSearch(row, value.search) &&
        Object.entries(value.filters).every(([column, kept]) => kept.includes(cellText(row.cells[column]))),
    );

    const actions = (allowEdit || downloadUrl) && (
      <div className="flex items-center gap-2">
        {allowEdit && (
          <ButtonBase
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label="Edit report"
            disabled={disabled || readOnly}
            onClick={() => update({ action: 'edit' }, 'commit')}
          >
            <HugeiconsIcon icon={PencilEdit02Icon} size={16} aria-hidden="true" />
          </ButtonBase>
        )}
        {downloadUrl && (
          <ButtonBase asChild variant="secondary" size="icon-sm">
            <a href={downloadUrl} download aria-label="Download report">
              <HugeiconsIcon icon={Download01Icon} size={16} aria-hidden="true" />
            </a>
          </ButtonBase>
        )}
      </div>
    );

    return (
      // Figma "Results table / Default": header, 12px, totals, 12px, search, 12px, table.
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        end={actions}
      >
        {metrics && <SummaryMetricsBase metrics={metrics} label="Totals" />}
        {allowSearch && (
          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <InputBase
              type="search"
              className="ps-9"
              value={value.search}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              disabled={disabled}
              onChange={(event) => update({ search: event.currentTarget.value }, 'input')}
            />
          </div>
        )}
        <DataTableBase
          columns={columns}
          rows={visible}
          emptyMessage={emptyMessage}
          maxHeight={maxHeight}
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={description ? `${id}-description` : undefined}
          onRowActivate={
            allowOpenRow && !disabled && !readOnly ? (row) => update({ row: row.value }, 'commit') : undefined
          }
          rowActionLabel={(row) => `Open ${cellText(row.cells[columns[0]?.key ?? ''])}`}
          headerAccessory={(column) => {
            const filter = filterFor.get(column.key);
            if (!filter) return null;
            const options = distinct(rows, column.key).map((text) => ({ value: text, label: text }));
            if (!options.length) return null;
            return (
              <FilterMenu
                {...ctx.child<string[]>(`filter-${column.key}`, (kept) => {
                  const nextFilters = { ...value.filters };
                  if (kept.length === options.length) delete nextFilters[column.key];
                  else nextFilters[column.key] = kept;
                  update({ filters: nextFilters }, 'commit');
                })}
                label={column.label}
                trigger="icon"
                options={options}
                value={value.filters[column.key]}
                allLabel={filter.allLabel}
                searchPlaceholder={filter.searchPlaceholder}
                disabled={disabled}
                readOnly={readOnly}
              />
            );
          }}
        />
        <p role="status" className="sr-only">
          {`${visible.length} of ${rows.length} rows`}
        </p>
      </FieldFrame>
    );
  },
});
