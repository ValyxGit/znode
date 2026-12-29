import { useEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import type { Static, TNever, TObject, TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';
import { ComponentErrorBoundary } from './ComponentErrorBoundary';
import type { ChangeEvent, ChangeTrigger, ErrorEvent, OnChange, OnError, SelectEvent, ValueIssue } from './events';
import { propsErrorMessage } from './propsErrorMessage';

export type Tier = 'atom' | 'molecule' | 'organism';

/** field: holds a value. action: sends its `value` on activation (Button). display: shows data, reports errors only. */
export type Category = 'field' | 'action' | 'display';

export type ComponentMeta = {
  /** One sentence: what the user sees and does. */
  description: string;
  /** When the model should pick this component over the others. */
  whenToUse?: string;
  /** When the model should not pick it, each case naming what to use instead. Required when `llm` is true. */
  whenNotToUse?: string;
  /**
   * What the component sends back and what it means for the model, e.g. "The chosen option's `value`". Required for
   * LLM-facing fields and actions; display components send nothing.
   */
  answer?: string;
  /**
   * Layout hint for the host's card, not for the model: `compact` fields (a short input, a file drop) may share a
   * row with the next compact field when the card is wide enough. Default `full`: the field takes its own row.
   */
  width?: 'compact' | 'full';
  /** Included in schemas/chat-llm-metadata.json. */
  llm: boolean;
};

/** Props a parent passes to a composed child: a derived `fieldName` plus the two wired callbacks. */
export type ChildProps<CV> = {
  fieldName: string;
  onChange: OnChange<CV>;
  onError: OnError;
};

export type RenderContext<V> = {
  /**
   * Send the full current value up. Adds `fieldName`, `component`, `valid` and `issues`. Pass `entryIssues` when what
   * the user entered can't be put in the value (e.g. a half-typed date): the event is then invalid for that reason.
   */
  emit: (value: V, trigger?: ChangeTrigger, entryIssues?: ValueIssue[]) => void;
  /** Tell the host what the user pointed at (trigger `select`), or null. It is not a value: nothing is validated. */
  select: (selection: SelectEvent['value']) => void;
  /**
   * Wire a composed child. Its value changes go to `onValue` (the parent then emits its own full value); what the user
   * points at in it goes straight up as the parent's own `select`;
   * its errors go up with this component prepended to `componentChain`.
   */
  child: <CV = unknown>(part: string, onValue?: (value: CV, event: ChangeEvent<CV>) => void) => ChildProps<CV>;
};

type Callbacks<V extends TSchema> = [V] extends [TNever]
  ? { onChange?: (event: SelectEvent) => void; onError?: OnError }
  : { onChange?: OnChange<Static<V>>; onError?: OnError };

export type ChatComponentProps<P extends TObject, V extends TSchema = TNever> = Static<P> & Callbacks<V>;

export type ComponentDefinition<P extends TObject, V extends TSchema> = {
  name: string;
  tier: Tier;
  category: Category;
  propsSchema: P;
  /** Required for fields and actions. */
  valueSchema?: V;
  meta: ComponentMeta;
  /** What counts as "no answer" for `required`. Default: undefined, null, blank string, empty array. */
  isEmpty?: (value: Static<V>) => boolean;
  /** Checks the schema can't express (e.g. end date on or after start). Runs only when the value matches its schema. */
  validateValue?: (value: Static<V>, props: Static<P>) => ValueIssue[];
  /**
   * Prop checks the schema can't express (e.g. a link that would run a script). Runs only when the props match the
   * schema; a problem is handled like invalid props: `onError` with `kind: 'props'` and nothing rendered.
   */
  validateProps?: (props: Static<P>) => { path: string; message: string } | null;
  /**
   * The view, rendered with valid props only. It is a React component, so hooks are allowed:
   * write it as a named function, e.g. `render: function SingleSelectView({ props, ctx }) { … }`.
   */
  render: (input: { props: Static<P>; ctx: RenderContext<Static<V>> }) => ReactNode;
};

export type ChatComponent<P extends TObject, V extends TSchema = TNever> = {
  (props: ChatComponentProps<P, V>): ReactNode;
  displayName: string;
  componentName: string;
  tier: Tier;
  category: Category;
  propsSchema: P;
  valueSchema?: V;
  meta: ComponentMeta;
};

const REQUIRED_MESSAGE = 'This field is required.';

function defaultIsEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** Callbacks are not data: they are left out before the props are checked against the schema. */
function dataProps(props: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== 'function') out[key] = value;
  }
  return out;
}

function firstPropsError(schema: TSchema, data: unknown): { path: string; message: string } | null {
  if (Value.Check(schema, data)) return null;
  const first = Value.Errors(schema, data).First();
  return { path: first?.path || '/', message: first ? propsErrorMessage(first, schema) : 'Invalid props.' };
}

function withField(event: Omit<ErrorEvent, 'fieldName'>, fieldName: string | undefined): ErrorEvent {
  return fieldName === undefined ? event : { ...event, fieldName };
}

/**
 * The only way to build a znode component. It enforces the contract:
 * props are checked (invalid props → `onError` and nothing rendered, never a throw), render errors are caught
 * the same way (the host decides what to show),
 * and every change goes up as one `onChange` carrying the full value.
 */
export function defineComponent<P extends TObject, V extends TSchema = TNever>(
  def: ComponentDefinition<P, V>,
): ChatComponent<P, V> {
  type Data = Static<P>;
  type Val = Static<V>;
  const isEmpty = (def.isEmpty ?? defaultIsEmpty) as (value: Val) => boolean;

  function valueIssues(value: Val, props: Data): ValueIssue[] {
    if ((props as { required?: boolean }).required && isEmpty(value)) return [{ path: '/', message: REQUIRED_MESSAGE }];
    if (value === undefined) return [];
    if (def.valueSchema && !Value.Check(def.valueSchema, value)) {
      return [...Value.Errors(def.valueSchema, value)].map((e) => ({ path: e.path || '/', message: e.message }));
    }
    return def.validateValue?.(value, props) ?? [];
  }

  const View = def.render as ComponentType<{ props: Data; ctx: RenderContext<Val> }>;

  function Defined(allProps: ChatComponentProps<P, V>) {
    const { onChange, onError, ...rest } = allProps as Record<string, unknown> & {
      onChange?: OnChange<Val>;
      onError?: OnError;
    };
    const data = dataProps(rest);
    const fieldName = typeof data.fieldName === 'string' ? data.fieldName : undefined;
    const propsError = firstPropsError(def.propsSchema, data) ?? def.validateProps?.(data as Data) ?? null;

    const latest = useRef({ onChange, onError, fieldName, props: data as Data });
    latest.current = { onChange, onError, fieldName, props: data as Data };

    // Report invalid props from an effect (never during render), once per distinct error.
    const reported = useRef<string | null>(null);
    useEffect(() => {
      if (!propsError) {
        reported.current = null;
        return;
      }
      const key = `${propsError.path}\u0000${propsError.message}`;
      if (reported.current === key) return;
      reported.current = key;
      latest.current.onError?.(
        withField(
          { component: def.name, componentChain: [def.name], kind: 'props', ...propsError },
          latest.current.fieldName,
        ),
      );
    });

    const ctx = useMemo<RenderContext<Val>>(() => {
      const select = (selection: SelectEvent['value']) => {
        const { onChange: send, fieldName: name } = latest.current;
        send?.({ fieldName: name ?? def.name, component: def.name, value: selection, trigger: 'select', valid: true });
      };
      return {
        select,
        emit(value, trigger = 'input', entryIssues) {
          const { onChange: send, fieldName: name, props } = latest.current;
          if (!send) return;
          const issues = entryIssues?.length ? entryIssues : valueIssues(value, props);
          send({
            fieldName: name ?? def.name,
            component: def.name,
            value,
            trigger,
            valid: issues.length === 0,
            ...(issues.length ? { issues } : {}),
          });
        },
        child(part, onValue) {
          return {
            fieldName: `${latest.current.fieldName ?? def.name}.${part}`,
            onChange: (event) => (event.trigger === 'select' ? select(event.value) : onValue?.(event.value, event)),
            onError: (event) =>
              latest.current.onError?.(
                withField({ ...event, componentChain: [def.name, ...event.componentChain] }, latest.current.fieldName),
              ),
          };
        },
      };
    }, []);

    // On any error the component renders nothing: the host (zoolander) gets `onError` and decides what to show.
    if (propsError) return null;

    return (
      <ComponentErrorBoundary
        onCatch={(error) =>
          latest.current.onError?.(
            withField(
              { component: def.name, componentChain: [def.name], kind: 'runtime', path: '/', message: error.message },
              latest.current.fieldName,
            ),
          )
        }
      >
        <View props={data as Data} ctx={ctx} />
      </ComponentErrorBoundary>
    );
  }

  return Object.assign(Defined, {
    displayName: def.name,
    componentName: def.name,
    tier: def.tier,
    category: def.category,
    propsSchema: def.propsSchema,
    valueSchema: def.valueSchema,
    meta: def.meta,
  }) as unknown as ChatComponent<P, V>;
}
