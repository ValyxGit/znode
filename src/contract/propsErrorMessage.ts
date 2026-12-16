import type { TSchema } from '@sinclair/typebox';
import { ValueErrorType, type ValueError } from '@sinclair/typebox/value';

/**
 * Turns a TypeBox error into a sentence a person can act on, for `onError`'s `message`. The JSON comes from the
 * agent, so the message names the prop as it is written there and says what was expected and what came instead,
 * e.g. `Unknown prop "title". Allowed props: fieldName, label, …` rather than TypeBox's "Unexpected property".
 */

/** `/options/2/label` → `options[2].label`. */
export function propPath(pointer: string): string {
  return pointer
    .split('/')
    .slice(1)
    .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'))
    .reduce((out, part) => (/^\d+$/.test(part) ? `${out}[${part}]` : out ? `${out}.${part}` : part), '');
}

function parentPath(pointer: string): string {
  return propPath(pointer.slice(0, pointer.lastIndexOf('/')));
}

function lastKey(pointer: string): string {
  return propPath(`/${pointer.slice(pointer.lastIndexOf('/') + 1)}`);
}

/** What came, for the message. A host-only or sensitive value is described by its kind only, never echoed. */
function kindOf(value: unknown, hidden = false): string {
  if (value === undefined) return 'nothing';
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'a list';
  if (typeof value === 'object') return 'an object';
  if (hidden) return typeof value === 'string' ? 'a private value (not shown)' : `a ${typeof value}`;
  if (typeof value === 'string')
    return `the text ${JSON.stringify(value.length > 40 ? `${value.slice(0, 40)}…` : value)}`;
  if (typeof value === 'number' || typeof value === 'boolean') return `${typeof value} ${String(value)}`;
  return typeof value;
}

function literals(schema: TSchema): unknown[] | null {
  const variants = (schema as { anyOf?: TSchema[] }).anyOf;
  if (!variants?.every((variant) => 'const' in variant)) return null;
  return variants.map((variant) => (variant as TSchema & { const: unknown }).const);
}

const isPrivate = (schema: TSchema | undefined) => schema?.['x-host'] === true || schema?.['x-sensitive'] === true;

/** The schemas a pointer segment can lead to from `schema`, through unions and into objects, records and lists. */
function childSchemas(schema: TSchema, key: string): TSchema[] {
  const variants = (schema.anyOf ?? schema.oneOf ?? schema.allOf ?? [schema]) as TSchema[];
  return variants.flatMap((variant) => {
    if (variant !== schema && (variant.anyOf || variant.oneOf || variant.allOf)) return childSchemas(variant, key);
    const out: TSchema[] = [];
    const property = (variant.properties as Record<string, TSchema> | undefined)?.[key];
    if (property) out.push(property);
    out.push(...Object.values((variant.patternProperties as Record<string, TSchema> | undefined) ?? {}));
    if (typeof variant.additionalProperties === 'object') out.push(variant.additionalProperties as TSchema);
    if (variant.items && /^\d+$/.test(key)) out.push(variant.items as TSchema);
    return out;
  });
}

/**
 * Whether the value at `pointer` sits in a host-only (`x-host`) or sensitive (`x-sensitive`) part of the props, e.g.
 * a header in host-only `upload.headers`. Such a value is never echoed: the message may reach the model or a log.
 */
function isPrivateValue(root: TSchema | undefined, error: ValueError): boolean {
  if (isPrivate(error.schema)) return true;
  if (!root) return false;
  let nodes = [root];
  for (const key of error.path
    .split('/')
    .slice(1)
    .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'))) {
    if (nodes.some(isPrivate)) return true;
    nodes = nodes.flatMap((node) => childSchemas(node, key));
  }
  return nodes.some(isPrivate);
}

const FORMATS: Record<string, string> = { date: 'a date written YYYY-MM-DD', email: 'an email address' };

/**
 * The first error of the union variant the author most likely meant: the one with the fewest errors (so a matching
 * `kind` wins), then the one that got deepest. Undefined when no variant got past the union itself.
 */
function closestVariantError(error: ValueError): ValueError | undefined {
  let best: { first: ValueError; count: number } | undefined;
  for (const variant of error.errors) {
    const all = [...variant];
    const first = all[0];
    if (!first) continue;
    if (!best || all.length < best.count || (all.length === best.count && first.path.length > best.first.path.length))
      best = { first, count: all.length };
  }
  return best && best.first.path.length > error.path.length ? best.first : undefined;
}

/**
 * The message for one props error. Pass the component's `root` props schema, so a value inside a host-only or
 * sensitive part is described by its kind only.
 */
export function propsErrorMessage(error: ValueError, root?: TSchema): string {
  const { type, schema, path } = error;
  const name = propPath(path);
  const at = name ? `"${name}"` : 'The props';
  const s = schema as Record<string, unknown>;
  const hidden = isPrivateValue(root, error);
  const came = kindOf(error.value, hidden);

  switch (type) {
    case ValueErrorType.ObjectRequiredProperty: {
      const parent = parentPath(path);
      return parent
        ? `"${parent}" is missing the required "${lastKey(path)}".`
        : `Missing the required prop "${lastKey(path)}".`;
    }
    case ValueErrorType.ObjectAdditionalProperties: {
      const parent = parentPath(path);
      // Host-only props are left out: the message may reach the model, which must never set them.
      const allowed = Object.entries((s.properties as Record<string, TSchema> | undefined) ?? {})
        .filter(([, prop]) => prop['x-host'] !== true)
        .map(([key]) => key);
      const list = allowed.length ? ` Allowed: ${allowed.join(', ')}.` : '';
      return parent
        ? `"${parent}" has an unknown key "${lastKey(path)}".${list}`
        : `Unknown prop "${lastKey(path)}".${list}`;
    }
    case ValueErrorType.String:
      return `${at} must be text, not ${came}.`;
    case ValueErrorType.Number:
      return `${at} must be a number, not ${came}.`;
    case ValueErrorType.Integer:
      return `${at} must be a whole number, not ${came}.`;
    case ValueErrorType.Boolean:
      return `${at} must be true or false, not ${came}.`;
    case ValueErrorType.Array:
      return `${at} must be a list, not ${came}.`;
    case ValueErrorType.Object:
      return `${at} must be an object, not ${came}.`;
    case ValueErrorType.Null:
      return `${at} must be null, not ${came}.`;
    case ValueErrorType.Literal:
      return `${at} must be ${JSON.stringify(s.const)}, not ${came}.`;
    case ValueErrorType.Union: {
      const allowed = literals(schema);
      if (allowed) return `${at} must be one of ${allowed.map((v) => JSON.stringify(v)).join(', ')}, not ${came}.`;
      const inner = closestVariantError(error);
      return inner ? propsErrorMessage(inner, root) : `${at} doesn't match any of its allowed shapes.`;
    }
    case ValueErrorType.StringMinLength:
      return s.minLength === 1
        ? `${at} must not be empty.`
        : `${at} must be at least ${String(s.minLength)} characters.`;
    case ValueErrorType.StringMaxLength:
      return `${at} must be at most ${String(s.maxLength)} characters.`;
    case ValueErrorType.StringPattern:
      return `${at} must match the pattern ${String(s.pattern)}, not ${came}.`;
    case ValueErrorType.StringFormat:
    case ValueErrorType.StringFormatUnknown:
      return `${at} must be ${FORMATS[String(s.format)] ?? `in the "${String(s.format)}" format`}, not ${came}.`;
    case ValueErrorType.ArrayMinItems:
      return `${at} needs at least ${String(s.minItems)} item${s.minItems === 1 ? '' : 's'}.`;
    case ValueErrorType.ArrayMaxItems:
      return `${at} can have at most ${String(s.maxItems)} items.`;
    case ValueErrorType.ArrayUniqueItems:
      return `${at} must not repeat an item.`;
    case ValueErrorType.NumberMinimum:
    case ValueErrorType.IntegerMinimum:
      return `${at} must be at least ${String(s.minimum)}, not ${came}.`;
    case ValueErrorType.NumberMaximum:
    case ValueErrorType.IntegerMaximum:
      return `${at} must be at most ${String(s.maximum)}, not ${came}.`;
    case ValueErrorType.NumberExclusiveMinimum:
    case ValueErrorType.IntegerExclusiveMinimum:
      return `${at} must be more than ${String(s.exclusiveMinimum)}, not ${came}.`;
    case ValueErrorType.NumberExclusiveMaximum:
    case ValueErrorType.IntegerExclusiveMaximum:
      return `${at} must be less than ${String(s.exclusiveMaximum)}, not ${came}.`;
    default:
      return `${at}: ${error.message}.`;
  }
}
