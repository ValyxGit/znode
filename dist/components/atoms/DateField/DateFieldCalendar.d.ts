type DateFieldCalendarProps = {
    /** YYYY-MM-DD, or "" while no date is chosen. */
    value: string;
    min?: string;
    max?: string;
    onSelect: (value: string) => void;
};
/** One month with month and year menus. Days outside `min` and `max` can't be picked. */
export declare function DateFieldCalendar({ value, min, max, onSelect }: DateFieldCalendarProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=DateFieldCalendar.d.ts.map