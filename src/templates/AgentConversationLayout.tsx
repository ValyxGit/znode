import type { ReactNode, RefObject } from "react";
import { ButtonGroup } from "@/primitives/button-group";
import { cn } from "@/primitives/utils";
import { agentChatCard } from "@/tokens/ChatCardSurface";
import { AgentPromptComposer } from "@/organisms/AgentPromptComposer";

export { agentChatCard };

export function AgentConversationLayout({
  title,
  label,
  heading,
  actions,
  children,
  composer,
  paneHeader,
  contained = false,
  surfaceClassName,
}: {
  title: string;
  label: string;
  heading?: RefObject<HTMLHeadingElement>;
  actions?: ReactNode;
  children: ReactNode;
  composer?: ReactNode;
  paneHeader?: ReactNode;
  contained?: boolean;
  surfaceClassName?: string;
}) {
  const framed = contained || Boolean(paneHeader);
  const contentWidth = framed ? "mx-auto w-full max-w-4xl px-4 sm:px-6" : "";
  return (
    <section
      className={`mx-auto flex w-full min-w-0 flex-col ${framed ? "flex-1" : "max-w-4xl"} ${contained ? "h-full min-h-0 overflow-hidden bg-background" : ""} ${surfaceClassName ?? ""}`}
      aria-label={label}
    >
      {paneHeader || (
        <header
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border",
            contained ? "min-h-10 shrink-0 px-4" : "min-h-13 py-2",
          )}
        >
          <h1
            ref={heading}
            tabIndex={-1}
            className={cn(
              "min-w-0 break-words outline-none",
              contained ? "text-p-sm font-normal" : "text-p-md font-medium",
            )}
          >
            {title}
          </h1>
          {actions && (
            <ButtonGroup className="flex-wrap" aria-label="Conversation actions">
              {actions}
            </ButtonGroup>
          )}
        </header>
      )}
      <div
        className={`min-w-0 flex-1 space-y-5 py-4 ${contained ? "min-h-0 overflow-y-auto" : ""} ${contentWidth}`}
      >
        {children}
      </div>
      {composer && (
        <div
          className={`${contained ? "relative shrink-0" : "sticky bottom-0"} z-10 space-y-2 py-3 ${surfaceClassName ?? "bg-background"} ${framed ? contentWidth : "border-t border-border"}`}
        >
          {composer}
        </div>
      )}
    </section>
  );
}

export function AgentUserMessage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-card bg-neutral-100 px-4 py-2 text-p-sm dark:bg-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function AgentConversationComposer({
  label,
  placeholder,
  value,
  onChange,
  onAsk,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onAsk: (value: string) => void;
}) {
  return (
    <AgentPromptComposer
      compact
      value={value}
      onChange={onChange}
      inputLabel={label}
      placeholder={placeholder}
      micLabel="Dictate follow-up"
      sendLabel="Ask Valyx"
      onSubmit={() => onAsk(value.trim())}
    />
  );
}
