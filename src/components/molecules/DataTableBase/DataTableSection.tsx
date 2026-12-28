import { useId } from 'react';
import { DataTableBase, type DataTableBaseProps } from './DataTableBase';

export type DataTableSectionProps = Omit<DataTableBaseProps, 'labelledBy' | 'describedBy'> & {
  label?: string;
  description?: string;
};

/** A table under its heading and muted line (Figma "Source evidence panel" sections: the table is 8px below). */
export function DataTableSection({ label, description, ...table }: DataTableSectionProps) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {(label || description) && (
        <div>
          {label && (
            <h3 id={`${id}-label`} className="text-label text-foreground">
              {label}
            </h3>
          )}
          {description && (
            <p id={`${id}-description`} className="text-description text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}
      <DataTableBase
        {...table}
        labelledBy={label ? `${id}-label` : undefined}
        describedBy={description ? `${id}-description` : undefined}
      />
    </div>
  );
}
