import { HugeiconsIcon } from "@hugeicons/react";
import {
  Loading03Icon,
  CheckmarkCircle02Icon,
  ArrowDown01Icon,
} from "@hugeicons-pro/core-stroke-standard";
import { Button } from "@/primitives/button";
import type { TdsChat } from "@/features/workflows/tds";
export function TdsWorking({
  pending,
  onResume,
}: {
  pending: TdsChat["pending"];
  onResume: () => void;
}) {
  if (!pending) return null;
  if (pending.status === "stopped")
    return (
      <div className="space-y-2 text-p-sm text-muted-foreground">
        <p>Response stopped. Your conversation and selections are saved.</p>
        <Button size="sm" variant="secondary" onClick={onResume}>
          Continue response
        </Button>
      </div>
    );
  const steps =
    pending.kind === "send"
      ? ["Sending sample email", "Recording the sent message in Activity"]
      : pending.kind === "fetch"
        ? ["Retrieving the sample statement", "Checking statement details"]
        : pending.kind === "reconcile"
          ? [
              "Reading the sample Form 26AS statement",
              "Checking customer TANs and period",
              "Comparing recorded deductions with credits",
            ]
          : pending.kind === "understand"
            ? ["Checking your request", "Identifying the details needed"]
            : ["Reviewing the reconciliation context", "Preparing your response"];
  const label =
    pending.kind === "send"
      ? "Sending sample email…"
      : pending.kind === "reconcile" || pending.kind === "fetch"
        ? `${steps[Math.min(pending.phase, steps.length - 1)]}…`
        : "Thinking…";
  return (
    <div className="flex flex-wrap items-start gap-2" aria-label="Valyx working">
      <TdsStepDisclosure label={label} steps={steps} completed={pending.phase} />
    </div>
  );
}

export function TdsStepDisclosure({
  label,
  steps,
  completed,
}: {
  label: string;
  steps: string[];
  completed: number;
}) {
  const working = completed < steps.length;
  return (
    <details className="group w-fit max-w-full text-muted-foreground">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-control px-2 py-1.5 text-p-xs hover:bg-muted focus-visible:outline-brand-500 [&::-webkit-details-marker]:hidden">
        <HugeiconsIcon
          icon={working ? Loading03Icon : CheckmarkCircle02Icon}
          size={16}
          className={working ? "shrink-0 animate-spin motion-reduce:animate-none" : "shrink-0"}
          aria-hidden="true"
        />
        <span role={working ? "status" : undefined} className="min-w-0">
          {label}
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          className="shrink-0 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <ol className="ml-4 space-y-2 border-l border-border py-2 pl-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-2 text-p-xs">
            {index < completed ? (
              <HugeiconsIcon
                icon={CheckmarkCircle02Icon}
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />
            ) : index === completed ? (
              <HugeiconsIcon
                icon={Loading03Icon}
                size={14}
                className="shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <span
                className="flex h-4 w-3.5 shrink-0 items-center justify-center"
                aria-hidden="true"
              >
                <span className="size-1.5 rounded-full bg-border" />
              </span>
            )}
            <span>{step}</span>
            <span className="sr-only">
              {index < completed ? "Complete" : index === completed ? "In progress" : "Pending"}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}
