import { useId } from 'react';
import { defineComponent } from '@/contract';
import { DataTableBase } from './DataTableBase';
import { DataTablePropsSchema, dataTableMeta } from './DataTable.schema';

export const DataTable = defineComponent({
  name: 'DataTable',
  tier: 'molecule',
  category: 'display',
  propsSchema: DataTablePropsSchema,
  meta: dataTableMeta,
  render: function DataTableView({ props }) {
    const { label, description, columns, rows, emptyMessage, maxHeight } = props;
    const id = useId();
    return (
      // Figma "Source evidence panel" sections: 14px medium heading, 12/20 muted line, table 8px below.
      <div className="flex min-w-0 flex-col gap-2">
        {(label || description) && (
          <div>
            {label && (
              <h3 id={`${id}-label`} className="text-p-sm font-medium text-neutral-700 dark:text-foreground">
                {label}
              </h3>
            )}
            {description && (
              <p id={`${id}-description`} className="text-p-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}
        <DataTableBase
          columns={columns}
          rows={rows}
          emptyMessage={emptyMessage}
          maxHeight={maxHeight}
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={description ? `${id}-description` : undefined}
        />
      </div>
    );
  },
});
