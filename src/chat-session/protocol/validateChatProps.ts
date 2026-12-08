import type { TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

function formatFirstError(schema: TSchema, value: unknown): string {
  const errors = [...Value.Errors(schema, value)];
  const first = errors[0];
  if (!first) return 'Invalid props.';
  return `${first.path || '/'}: ${first.message}`;
}

function isUnknownTypeError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === 'ValueCheckUnknownTypeError' || /Unknown type/i.test(err.message))
  );
}

/** Omit callback props before validating JSON-serializable fields. */
function propsWithoutFunctions(props: unknown): unknown {
  if (props === null || typeof props !== 'object' || Array.isArray(props)) return props;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    if (typeof value !== 'function') out[key] = value;
  }
  return out;
}

/**
 * Fail fast when host or Storybook passes invalid props.
 * When the full PropsSchema includes functions (`Type.Unsafe` / `UnknownFunctionSchema`),
 * pass the matching `*LlmPropsSchema` as the fourth argument — TypeBox cannot `Check` function types.
 */
export function validateChatProps(
  schema: TSchema,
  props: unknown,
  componentName: string,
  llmSchema?: TSchema,
): void {
  if (llmSchema) {
    const serializable = propsWithoutFunctions(props);
    if (!Value.Check(llmSchema, serializable)) {
      throw new Error(`[${componentName}] ${formatFirstError(llmSchema, serializable)}`);
    }
    return;
  }

  try {
    if (Value.Check(schema, props)) return;
    throw new Error(`[${componentName}] ${formatFirstError(schema, props)}`);
  } catch (err) {
    if (isUnknownTypeError(err)) {
      throw new Error(
        `[${componentName}] Props schema includes non-JSON types (e.g. callbacks). Pass *LlmPropsSchema as the 4th argument to validateChatProps.`,
      );
    }
    throw err;
  }
}