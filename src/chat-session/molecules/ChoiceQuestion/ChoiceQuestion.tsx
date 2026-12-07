import { useId, useState } from 'react';
import { Button } from '@/primitives/button';
import { Checkbox } from '@/primitives/checkbox';
import { DateField } from '@/primitives/date-field';
import { Label } from '@/primitives/label';
import { ChoiceOptionsList, type ChoiceListItem } from '@/chat-session/molecules/ChoiceOptionsList';
import { SEED_TDS_CUSTOMERS, validTdsScope, type TdsQuestion, type TdsScope } from '@/chat-session/domain';

const QUESTION_OPTIONS: Record<TdsQuestion, Array<{ id: string; label: string; prompt?: string }>> = {
  period: [
    { id: 'q3', label: 'July–September 2026', prompt: 'July–September 2026' },
    { id: 'fytd', label: 'Financial year to date', prompt: 'Financial year to date' },
    { id: 'custom-dates', label: 'Choose dates' },
  ],
  customers: [
    { id: 'all', label: 'All customers', prompt: 'All sample customers' },
    { id: 'pick', label: 'Choose customers' },
  ],
  source: [
    { id: 'portal', label: 'Fetch from Income Tax Portal', prompt: 'Fetch from Income Tax Portal' },
    { id: 'upload', label: 'Upload statement', prompt: 'Upload statement' },
  ],
  connection: [],
  upload: [],
};

export function TdsQuestionChoices({
  question,
  title,
  scope,
  onChoose,
}: {
  question: TdsQuestion;
  title: string;
  scope: TdsScope;
  onChoose: (text: string) => void;
}) {
  const id = useId();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dates, setDates] = useState({ start: scope.start, end: scope.end });
  const [customers, setCustomers] = useState(scope.customerIds);
  const [error, setError] = useState('');

  const rawOptions = QUESTION_OPTIONS[question];

  function commitExpand() {
    if (question === 'period') {
      if (validTdsScope({ ...scope, ...dates }, SEED_TDS_CUSTOMERS)) {
        onChoose(`${dates.start} to ${dates.end}`);
      } else {
        setError('Choose valid dates between 01 Apr and 20 Nov 2026.');
      }
    } else if (question === 'customers' && customers.length) {
      const names = SEED_TDS_CUSTOMERS.filter((customer) => customers.includes(customer.id)).map(
        (customer) => customer.name,
      );
      onChoose(`Include ${names.join(' and ')}`);
    }
  }

  const items: ChoiceListItem[] = rawOptions.map((option, index) => {
    if (option.prompt) {
      return {
        kind: 'preset',
        id: option.id,
        shortcut: index + 1,
        label: option.label,
        onSelect: () => onChoose(option.prompt!),
      };
    }
    const panelId = `${id}-${option.id}`;
    return {
      kind: 'expandable',
      id: option.id,
      shortcut: index + 1,
      label: option.label,
      expanded: expandedId === option.id,
      panelId,
      onToggle: () => {
        setExpandedId(expandedId === option.id ? null : option.id);
        setError('');
      },
      panel: (
        <>
          {question === 'period' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${id}-from`}>From</Label>
                <DateField id={`${id}-from`} value={dates.start} onChange={(start) => setDates({ ...dates, start })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${id}-to`}>To</Label>
                <DateField id={`${id}-to`} value={dates.end} onChange={(end) => setDates({ ...dates, end })} />
              </div>
            </div>
          )}
          {question === 'customers' && (
            <div className="space-y-3 rounded-control bg-muted/50 p-3">
              {SEED_TDS_CUSTOMERS.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-p-sm">
                  <Checkbox
                    checked={customers.includes(c.id)}
                    onChange={(e) =>
                      setCustomers(e.target.checked ? [...customers, c.id] : customers.filter((cid) => cid !== c.id))
                    }
                  />
                  {c.name}
                </label>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <Button type="button" variant="primary" size="sm" onClick={commitExpand}>
              Continue
            </Button>
          </div>
        </>
      ),
    };
  });

  items.push({
    kind: 'text',
    id: 'other',
    shortcut: rawOptions.length + 1,
    label: 'Other answer',
    onSubmit: (value) => onChoose(value),
  });

  return (
    <section className="w-full rounded-tile border border-border bg-card shadow-control" aria-labelledby={id}>
      <h3 id={id} className="px-4 pb-3 pt-4 text-p-md font-medium text-neutral-700 dark:text-foreground">
        {title}
      </h3>
      <div className="px-4 pb-3">
        <ChoiceOptionsList items={items} labelledBy={id} error={error} />
      </div>
    </section>
  );
}
