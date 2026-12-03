import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight01Icon } from "@hugeicons-pro/core-stroke-standard";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/primitives/button";
import { Checkbox } from "@/primitives/checkbox";
import { DateField } from "@/primitives/date-field";
import { Label } from "@/primitives/label";
import { Input } from "@/primitives/input";
import { SEED_TDS_CUSTOMERS } from "@/features/workflows/fixtures";
import { validTdsScope, type TdsQuestion, type TdsScope } from "@/features/workflows/tds";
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
  const [answer, setAnswer] = useState("");
  const [mode, setMode] = useState<"custom" | "other">();
  const typing = mode === "other";
  const custom = mode === "custom";
  const customFields = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (custom) customFields.current?.querySelector("input")?.focus();
  }, [custom]);
  const [dates, setDates] = useState({ start: scope.start, end: scope.end });
  const [customers, setCustomers] = useState(scope.customerIds);
  const [error, setError] = useState("");
  const options = {
    period: [
      { label: "July–September 2026", prompt: "July–September 2026" },
      { label: "Financial year to date", prompt: "Financial year to date" },
      { label: "Choose dates" },
    ],
    customers: [
      { label: "All customers", prompt: "All sample customers" },
      { label: "Choose customers" },
    ],
    source: [
      { label: "Fetch from Income Tax Portal", prompt: "Fetch from Income Tax Portal" },
      { label: "Upload statement", prompt: "Upload statement" },
    ],
    connection: [],
    upload: [],
  }[question];

  function submit() {
    if (typing) {
      const value = answer.trim();
      if (value) onChoose(value);
      return;
    }
    if (!custom) return;
    if (question === "period") {
      if (validTdsScope({ ...scope, ...dates }, SEED_TDS_CUSTOMERS)) {
        onChoose(`${dates.start} to ${dates.end}`);
      } else {
        setError("Choose valid dates between 01 Apr and 20 Nov 2026.");
      }
    } else if (question === "customers" && customers.length) {
      const names = SEED_TDS_CUSTOMERS.filter((customer) => customers.includes(customer.id)).map(
        (customer) => customer.name,
      );
      onChoose(`Include ${names.join(" and ")}`);
    }
  }

  return (
    <section
      className="w-full rounded-tile border border-border bg-card shadow-control"
      aria-labelledby={id}
    >
      <h3
        id={id}
        className="px-4 pb-3 pt-4 text-p-md font-medium text-neutral-700 dark:text-foreground"
      >
        {title}
      </h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <fieldset className="min-w-0 space-y-1 px-4 pb-3" aria-labelledby={id}>
          {options.map(({ label, prompt }) => (
            <Button
              key={label}
              type="button"
              size="lg"
              aria-expanded={prompt ? undefined : custom}
              className="h-auto min-h-10 w-full justify-between whitespace-normal px-3 py-2 text-left text-p-sm font-normal hover:bg-muted aria-expanded:bg-muted dark:text-foreground"
              onClick={() => {
                if (prompt) onChoose(prompt);
                else {
                  setMode("custom");
                  setError("");
                }
              }}
            >
              {label}
              <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden="true" />
            </Button>
          ))}
          <Input
            type="text"
            aria-label="Other answer"
            placeholder="Other"
            value={answer}
            className="h-auto min-h-10 border-transparent bg-transparent px-3 py-2 font-normal placeholder:text-current hover:bg-muted dark:text-foreground"
            onFocus={() => {
              setMode("other");
              setError("");
            }}
            onChange={(event) => setAnswer(event.currentTarget.value)}
          />
        </fieldset>
        {custom && question === "period" && (
          <div ref={customFields} className="mx-4 mb-4 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-from`} className="dark:text-foreground">
                From
              </Label>
              <DateField
                id={`${id}-from`}
                value={dates.start}
                onChange={(start) => setDates({ ...dates, start })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-to`} className="dark:text-foreground">
                To
              </Label>
              <DateField
                id={`${id}-to`}
                value={dates.end}
                onChange={(end) => setDates({ ...dates, end })}
              />
            </div>
          </div>
        )}
        {custom && question === "customers" && (
          <div ref={customFields} className="mx-4 mb-3 space-y-3 rounded-control bg-muted/50 p-3">
            {SEED_TDS_CUSTOMERS.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-p-sm">
                <Checkbox
                  checked={customers.includes(c.id)}
                  onChange={(e) =>
                    setCustomers(
                      e.target.checked
                        ? [...customers, c.id]
                        : customers.filter((id) => id !== c.id),
                    )
                  }
                />
                {c.name}
              </label>
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="mx-4 mb-3 text-p-sm text-danger-700">
            {error}
          </p>
        )}
        {mode && (
          <div className="flex justify-end border-t border-border px-4 py-2.5">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={typing ? !answer.trim() : question === "customers" && !customers.length}
            >
              Continue
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}
