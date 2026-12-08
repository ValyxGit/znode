/** Host journal payload when znode `validateChatProps` fails (see `onComponentError` in zoolander master card). */
export type ComponentErrorPayload = {
  componentChain: string[];
  fieldPath: string;
  message: string;
  blockId?: string;
};

/** Context value zoolander sets via `ChatBlockDiagnosticsContext.Provider` (no provider export from znode). */
export type ChatBlockDiagnostics = {
  blockId?: string;
  componentChain?: string[];
  onComponentError?: (error: ChatPropsValidationError) => void;
};

function splitFieldDetail(detail: string): { fieldPath: string; message: string } {
  const colon = detail.indexOf(': ');
  if (colon === -1) return { fieldPath: '/', message: detail };
  return { fieldPath: detail.slice(0, colon), message: detail.slice(colon + 2) };
}

export class ChatPropsValidationError extends Error {
  readonly componentChain: string[];
  readonly fieldPath: string;
  readonly validationMessage: string;
  readonly blockId?: string;

  constructor(componentChain: string[], detail: string, blockId?: string) {
    const { fieldPath, message } = splitFieldDetail(detail);
    const label = componentChain.join(' › ');
    super(`[${label}] ${fieldPath}: ${message}`);
    this.name = 'ChatPropsValidationError';
    this.componentChain = componentChain;
    this.fieldPath = fieldPath;
    this.validationMessage = message;
    this.blockId = blockId;
  }

  toJSON(): ComponentErrorPayload {
    return {
      componentChain: this.componentChain,
      fieldPath: this.fieldPath,
      message: this.validationMessage,
      ...(this.blockId !== undefined ? { blockId: this.blockId } : {}),
    };
  }
}

export function buildChatPropsValidationError(
  componentName: string,
  detail: string,
  diagnostics?: ChatBlockDiagnostics | null,
): ChatPropsValidationError {
  const componentChain = [...(diagnostics?.componentChain ?? []), componentName];
  return new ChatPropsValidationError(componentChain, detail, diagnostics?.blockId);
}
