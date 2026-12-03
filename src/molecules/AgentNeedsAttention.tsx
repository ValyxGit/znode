import {
  ArrowRight01Icon,
  Calculator01Icon,
  File01Icon,
  Mail01Icon,
  Search01Icon,
  Task01Icon,
} from "@hugeicons-pro/core-stroke-standard";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/primitives/button";
import { CardIcon } from "@/primitives/card-icon";
import type { AgentChat } from "./agentChats";

const chatIcons = {
  tds: Calculator01Icon,
  finance: Search01Icon,
  collections: Mail01Icon,
  northstar: File01Icon,
  "apex-ledger": File01Icon,
  schedule: Task01Icon,
  balances: Task01Icon,
} satisfies Record<AgentChat, typeof Task01Icon>;

export function AgentNeedsAttention({
  items,
  onOpen,
  onViewAll,
}: {
  items: { id: string; kind: AgentChat; title: string; reason: string }[];
  onOpen: (id: string) => void;
  onViewAll: () => void;
}) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-3" aria-labelledby="needs-attention">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="needs-attention" className="text-p-md font-medium">
          Needs Attention
        </h2>
        {items.length > 3 && (
          <Button type="button" size="sm" onClick={onViewAll}>
            View all {items.length}
          </Button>
        )}
      </div>
      <ul className="space-y-2">
        {items.slice(0, 3).map(({ id, kind, title, reason }) => (
          <li key={id}>
            <Button
              type="button"
              variant="secondary"
              className="group h-auto w-full justify-start gap-3 whitespace-normal rounded-card px-3 py-2 text-left shadow-card"
              onClick={() => onOpen(id)}
            >
              <CardIcon icon={chatIcons[kind]} />
              <span className="min-w-0 flex-1 space-y-0.5">
                <span className="block break-words text-p-sm font-medium text-foreground">
                  {reason}
                </span>
                <span className="block break-words text-p-xs font-normal text-muted-foreground">
                  {title}
                </span>
              </span>
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-control border border-border text-muted-foreground group-hover:text-foreground"
                aria-hidden="true"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
