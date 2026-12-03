import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons-pro/core-stroke-standard";
import { Button } from "@/primitives/button";

const minConversationWidth = 34;
const maxConversationWidth = 66;
const clampConversationWidth = (width: number) =>
  Math.max(minConversationWidth, Math.min(maxConversationWidth, Math.round(width)));

export function ReconciliationWorkspace({
  children,
  review,
  onCloseReview,
}: {
  children: ReactNode;
  review?: {
    title: string;
    content: ReactNode;
    resizable?: boolean;
    closeIcon?: boolean;
    closeLabel?: string;
  };
  onCloseReview?: () => void;
}) {
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startWidth: number }>();
  const conversationId = useId();
  const [conversationWidth, setConversationWidth] = useState(50);
  const title = review?.title;
  useEffect(() => {
    if (title) reviewHeading.current?.focus({ preventScroll: true });
  }, [title]);

  return (
    <div ref={workspace} className="@container relative flex h-full min-h-0 w-full overflow-hidden">
      <div
        id={conversationId}
        className={`min-h-0 min-w-0 flex-1 ${review ? "hidden @4xl:block" : ""}`}
        style={review?.resizable ? { flexGrow: conversationWidth } : undefined}
      >
        {children}
      </div>
      {review?.resizable && (
        <div
          role="separator"
          tabIndex={0}
          aria-label="Resize conversation and source records"
          aria-orientation="vertical"
          aria-controls={conversationId}
          aria-valuemin={minConversationWidth}
          aria-valuemax={maxConversationWidth}
          aria-valuenow={conversationWidth}
          aria-valuetext={`${conversationWidth}% conversation width`}
          className="group relative hidden w-2 shrink-0 cursor-col-resize touch-none select-none items-center justify-center bg-background outline-none @4xl:flex"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { startX: event.clientX, startWidth: conversationWidth };
          }}
          onPointerMove={(event) => {
            if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const availableWidth =
              (workspace.current?.clientWidth ?? 0) - event.currentTarget.offsetWidth;
            if (availableWidth <= 0) return;
            const { startX, startWidth } = drag.current;
            setConversationWidth(
              clampConversationWidth(
                startWidth + ((event.clientX - startX) / availableWidth) * 100,
              ),
            );
          }}
          onLostPointerCapture={() => {
            drag.current = undefined;
          }}
          onKeyDown={(event) => {
            const widths: Partial<Record<string, number>> = {
              ArrowLeft: conversationWidth - 2,
              ArrowRight: conversationWidth + 2,
              Home: minConversationWidth,
              End: maxConversationWidth,
            };
            const nextWidth = widths[event.key];
            if (nextWidth === undefined) return;
            event.preventDefault();
            setConversationWidth(clampConversationWidth(nextWidth));
          }}
        >
          <span
            aria-hidden="true"
            className="h-full w-px bg-border group-hover:bg-brand-500 group-focus-visible:bg-brand-500"
          />
          <span
            aria-hidden="true"
            className="absolute h-7 w-1 rounded-full bg-neutral-300 group-hover:bg-brand-500 group-focus-visible:bg-brand-500 dark:bg-muted-foreground"
          />
        </div>
      )}
      {review && (
        <section
          aria-label={review.title}
          className={`flex min-h-0 min-w-0 flex-1 flex-col bg-background ${review.resizable ? "" : "@4xl:border-l @4xl:border-border"}`}
          style={review.resizable ? { flexGrow: 100 - conversationWidth } : undefined}
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-2">
            <h2
              ref={reviewHeading}
              tabIndex={-1}
              className="min-w-0 break-words text-p-sm font-medium outline-none"
            >
              {review.title}
            </h2>
            {review.closeIcon ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={review.closeLabel ?? "Close source records"}
                onClick={onCloseReview}
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={onCloseReview}>
                Back to conversation
              </Button>
            )}
          </header>
          <div className="flex-1 space-y-4 overflow-auto p-4">{review.content}</div>
        </section>
      )}
    </div>
  );
}

export function ReconciliationQuestion({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const question = useRef<HTMLDivElement>(null);
  useEffect(() => {
    question.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={question}
      tabIndex={-1}
      aria-label="Reconciliation input"
      role="group"
      className={`max-h-[55dvh] overflow-auto rounded-card outline-none ${className}`}
    >
      {children}
    </div>
  );
}
