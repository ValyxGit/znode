import type { TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

function formatFirstError(schema: TSchema, value: unknown): string {
  const errors = [...Value.Errors(schema, value)];
  const first = errors[0];
  if (!first) return 'Invalid props.';
  return `${first.path || '/'}: ${first.message}`;
}

/**
 * Fail fast when host or Storybook passes invalid props.
 * LLM JSON should be checked against *LlmPropsSchema before callbacks are bound.
 */
export function validateChatProps(schema: TSchema, props: unknown, componentName: string): void {
  if (Value.Check(schema, props)) return;
  throw new Error(`[${componentName}] ${formatFirstError(schema, props)}`);
}