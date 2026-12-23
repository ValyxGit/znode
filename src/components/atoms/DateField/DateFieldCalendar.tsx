import { DayPicker, type ChevronProps } from 'react-day-picker';
import { dateToIso, isoToDate } from '@/lib/dateInput';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, ChevronRightIcon, Icon } from '@/icons';

function Chevron({ orientation, className }: ChevronProps) {
  return (
    <Icon
      icon={orientation === 'down' ? ChevronDownIcon : ChevronRightIcon}
      size={16}
      aria-hidden="true"
      className={cn(orientation === 'left' && 'rotate-180', className)}
    />
  );
}

const components = { Chevron };

const dayName = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** "Tuesday 20 January 2026": it contains the number on the button, which "20th" would not. */
const labels = {
  labelDayButton: (date: Date, { today, selected }: { today?: boolean; selected?: boolean }) =>
    [today && 'Today', dayName.format(date), selected && 'selected'].filter(Boolean).join(', '),
};

const navButton =
  'flex size-7 cursor-pointer items-center justify-center rounded-control text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 dark:text-foreground dark:hover:bg-muted';

/** react-day-picker drawn with Valyx tokens; it brings no styles of its own. */
const classNames = {
  root: 'text-p-sm text-foreground',
  months: 'relative',
  month: 'space-y-2',
  month_caption: 'flex h-7 items-center pe-16',
  dropdowns: 'flex items-center gap-1',
  dropdown_root:
    'relative rounded-control hover:bg-neutral-100 has-[select:focus-visible]:ring-2 has-[select:focus-visible]:ring-brand-500/40 dark:hover:bg-muted',
  dropdown: 'absolute inset-0 w-full cursor-pointer opacity-0',
  caption_label: 'flex h-7 items-center gap-1 px-2 font-medium',
  nav: 'absolute end-0 top-0 z-10 flex gap-1',
  button_previous: navButton,
  button_next: navButton,
  month_grid: 'border-collapse',
  weekday: 'size-8 text-p-xs font-normal text-muted-foreground',
  day: 'p-0 text-center',
  day_button:
    'flex size-8 cursor-pointer items-center justify-center rounded-control border border-transparent outline-none hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:cursor-not-allowed disabled:bg-transparent disabled:opacity-40 dark:hover:bg-muted',
  outside: 'text-muted-foreground',
  today: '[&>button]:border-brand-500',
  selected: '[&>button]:bg-brand-600 [&>button]:font-medium [&>button]:text-white [&>button]:hover:bg-brand-700',
};

type DateFieldCalendarProps = {
  /** YYYY-MM-DD, or "" while no date is chosen. */
  value: string;
  min?: string;
  max?: string;
  onSelect: (value: string) => void;
};

/** One month with month and year menus. Days outside `min` and `max` can't be picked. */
export function DateFieldCalendar({ value, min, max, onSelect }: DateFieldCalendarProps) {
  const selected = isoToDate(value);
  const from = isoToDate(min);
  const to = isoToDate(max);
  const today = new Date();
  // Open on the chosen date, or else on the pickable day nearest to today.
  const nearest = from && from > today ? from : to && to < today ? to : today;
  const shown = selected ?? nearest;
  // The year menu needs an end on each side; a date beyond them can still be typed.
  const firstYear = Math.min(today.getFullYear() - 20, shown.getFullYear());
  const lastYear = Math.max(today.getFullYear() + 10, shown.getFullYear());

  return (
    <DayPicker
      mode="single"
      required
      autoFocus
      showOutsideDays
      weekStartsOn={1}
      captionLayout="dropdown"
      selected={selected}
      defaultMonth={shown}
      startMonth={from && from <= shown ? from : new Date(firstYear, 0)}
      endMonth={to && to >= shown ? to : new Date(lastYear, 11)}
      disabled={[...(from ? [{ before: from }] : []), ...(to ? [{ after: to }] : [])]}
      components={components}
      labels={labels}
      classNames={classNames}
      onSelect={(date) => onSelect(dateToIso(date))}
    />
  );
}
