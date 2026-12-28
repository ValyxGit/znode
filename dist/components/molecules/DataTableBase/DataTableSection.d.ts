import { type DataTableBaseProps } from './DataTableBase';
export type DataTableSectionProps = Omit<DataTableBaseProps, 'labelledBy' | 'describedBy'> & {
    label?: string;
    description?: string;
};
/** A table under its heading and muted line (Figma "Source evidence panel" sections: the table is 8px below). */
export declare function DataTableSection({ label, description, ...table }: DataTableSectionProps): import("react").JSX.Element;
//# sourceMappingURL=DataTableSection.d.ts.map