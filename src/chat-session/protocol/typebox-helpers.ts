import { Type } from '@sinclair/typebox';

/** Non-serializable React tree — validated loosely at runtime. */
export const ReactNodeSchema = Type.Union([Type.String(), Type.Number(), Type.Boolean(), Type.Null(), Type.Any()]);

/** Runtime-checked as function; TypeScript arity is not encoded in JSON Schema. */
export const VoidFunctionSchema = Type.Unsafe<() => void>({ type: 'function' });
export const UnknownFunctionSchema = Type.Unsafe<(...args: never[]) => void>({ type: 'function' });

export const OptionalString = Type.Optional(Type.String());
export const OptionalBoolean = Type.Optional(Type.Boolean());

/** ISO calendar date YYYY-MM-DD */
export const IsoDateString = Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' });

/** Passthrough for DOM / React extended props. */
export const DomPassthrough = Type.Record(Type.String(), Type.Unknown());
