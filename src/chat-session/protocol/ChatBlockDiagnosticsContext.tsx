import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ChatBlockDiagnostics } from './ChatPropsValidationError';

export const ChatBlockDiagnosticsContext = createContext<ChatBlockDiagnostics | null>(null);

export function useChatBlockDiagnostics(): ChatBlockDiagnostics | null {
  return useContext(ChatBlockDiagnosticsContext);
}

/** Extends `componentChain` for in-package composition (organism → atom). Host uses zoolander provider at card boundary. */
export function NestChatBlockDiagnostics({ name, children }: { name: string; children: ReactNode }) {
  const parent = useChatBlockDiagnostics();
  const value = useMemo((): ChatBlockDiagnostics => {
    const componentChain = [...(parent?.componentChain ?? []), name];
    return {
      blockId: parent?.blockId,
      componentChain,
      onComponentError: parent?.onComponentError,
    };
  }, [name, parent?.blockId, parent?.componentChain, parent?.onComponentError]);

  return <ChatBlockDiagnosticsContext.Provider value={value}>{children}</ChatBlockDiagnosticsContext.Provider>;
}
