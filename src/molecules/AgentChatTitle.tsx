import { useRef, useState, type ReactNode, type RefObject } from "react";
import { Button } from "@/primitives/button";
import { Input } from "@/primitives/input";
import { cn } from "@/primitives/utils";

export function AgentChatTitle({
  title,
  onRename,
  heading,
  trigger,
  actions,
  className,
}: {
  title: string;
  onRename: (title: string) => void;
  heading?: RefObject<HTMLHeadingElement>;
  trigger?: RefObject<HTMLButtonElement>;
  actions?: ReactNode;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const localTrigger = useRef<HTMLButtonElement>(null);
  const buttonRef = trigger ?? localTrigger;

  function save(value: string) {
    const nextTitle = value.trim();
    if (nextTitle && nextTitle !== title) onRename(nextTitle);
    setDraft(null);
  }

  return (
    <header
      className={cn(
        "flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border px-4",
        className,
      )}
    >
      {draft === null ? (
        <h1 ref={heading} tabIndex={-1} className="min-w-0 text-p-sm font-normal outline-none">
          <Button
            ref={buttonRef}
            type="button"
            title="Rename chat"
            className="h-auto max-w-full px-0 py-0 text-p-sm font-normal text-foreground"
            onClick={() => setDraft(title)}
            onKeyDown={(event) => {
              if (event.key === "F2") setDraft(title);
            }}
          >
            <span className="truncate">{title}</span>
          </Button>
        </h1>
      ) : (
        <Input
          autoFocus
          aria-label="Chat title"
          className="max-w-sm"
          value={draft}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={(event) => save(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape"))
              return;
            event.preventDefault();
            if (event.key === "Enter") save(event.currentTarget.value);
            else setDraft(null);
            requestAnimationFrame(() => buttonRef.current?.focus());
          }}
        />
      )}
      {actions}
    </header>
  );
}
