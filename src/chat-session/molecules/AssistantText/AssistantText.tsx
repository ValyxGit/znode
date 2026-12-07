import type { CSSProperties } from 'react';
import { useRevealAfterAnimation } from '../../_internal/useRevealAfterAnimation';

export function AgentAssistantText({ text, onReveal }: { text: string; onReveal?: () => void }) {
  const lastWord = useRevealAfterAnimation<HTMLSpanElement>(onReveal, text);
  const parts = text.split(/(\s+)/);
  const lastWordIndex = parts.findLastIndex((part) => part.trim().length > 0);
  const intervals = Math.max(1, Math.floor(parts.length / 2));
  const wordGap = `min(var(--stream-gap), calc(2 * var(--duration-very-slow) / ${intervals}))`;
  return (
    <p className="max-w-prose whitespace-pre-wrap break-words text-p-sm">
      {parts.map((part, index) =>
        index % 2 === 1 || !part ? (
          part
        ) : (
          <span
            key={index}
            ref={index === lastWordIndex ? lastWord : undefined}
            className="t-chat-reply-word"
            style={{ '--chat-word-delay': `calc(${wordGap} * ${index / 2})` } as CSSProperties}
          >
            {part}
          </span>
        ),
      )}
    </p>
  );
}
