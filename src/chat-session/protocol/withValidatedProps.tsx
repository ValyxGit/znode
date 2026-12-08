import type { ComponentType } from 'react';
import type { TSchema } from '@sinclair/typebox';
import { useChatBlockDiagnostics } from './ChatBlockDiagnosticsContext';
import { validateChatProps } from './validateChatProps';

/** Wraps a component with runtime prop validation (for index re-exports). Host provider lives in zoolander. */
export function withValidatedProps<P extends object>(
  name: string,
  propsSchema: TSchema,
  Inner: ComponentType<P>,
  llmPropsSchema?: TSchema,
): ComponentType<P> {
  function WithValidatedProps(props: P) {
    const diagnostics = useChatBlockDiagnostics();
    validateChatProps(propsSchema, props, name, llmPropsSchema, diagnostics);
    return <Inner {...props} />;
  }
  WithValidatedProps.displayName = name;
  return WithValidatedProps;
}
