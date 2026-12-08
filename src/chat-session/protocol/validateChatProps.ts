import type { TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';
import type { ChatBlockDiagnostics } from './ChatPropsValidationError';
import { buildChatPropsValidationError } from './ChatPropsValidationError';

export function formatFirstValidationDetail(schema: TSchema, value: unknown): string {
  const errors = [...Value.Errors(schema, value)];
  const first = errors[0];
  if (!first) return '/: Invalid props.';
  return `${first.path || '/'}: ${first.message}`;
}

function isUnknownTypeError(err: unknown): boolean {
  return err instanceof Error && (err.name === 'ValueCheckUnknownTypeError' || /Unknown type/i.test(err.message));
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

function failValidation(componentName: string, detail: string, diagnostics?: ChatBlockDiagnostics | null): never {
  const error = buildChatPropsValidationError(componentName, detail, diagnostics);
  diagnostics?.onComponentError?.(error);
  throw error;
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
  diagnostics?: ChatBlockDiagnostics | null,
): void {
  if (llmSchema) {
    const serializable = propsWithoutFunctions(props);
    if (!Value.Check(llmSchema, serializable)) {
      failValidation(componentName, formatFirstValidationDetail(llmSchema, serializable), diagnostics);
    }
    return;
  }

  try {
    if (Value.Check(schema, props)) return;
    failValidation(componentName, formatFirstValidationDetail(schema, props), diagnostics);
  } catch (err) {
    if (isUnknownTypeError(err)) {
      failValidation(
        componentName,
        'Props schema includes non-JSON types (e.g. callbacks). Pass *LlmPropsSchema as the 4th argument to validateChatProps.',
        diagnostics,
      );
    }
    throw err;
  }
}
