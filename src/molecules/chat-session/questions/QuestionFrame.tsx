import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/primitives/utils';

export type QuestionFrameProps = {
  children: ReactNode;
  className?: string;
  /** Accessible name for the guided input region. */
  label?: string;
};

/**
 * Focusable scroll region wrapping a guided question card inside the chat composer area.
 * Matches `ReconciliationQuestion` on valyx-dashboard.
 */
export function QuestionFrame({ children, className, label = 'Reconciliation input' }: QuestionFrameProps) {
  const question = useRef<HTMLDivElement>(null);
  useEffect(() => {
    question.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={question}
      tabIndex={-1}
      aria-label={label}
      role="group"
      className={cn('max-h-[55dvh] overflow-auto rounded-card outline-none', className)}
    >
      {children}
    </div>
  );
}

QuestionFrame.displayName = 'QuestionFrame';

/** Legacy alias. */
export const ReconciliationQuestion = QuestionFrame;
