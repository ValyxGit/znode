import { type ReactNode } from 'react';
import type { Static, TNever, TObject, TSchema } from '@sinclair/typebox';
import type { ChangeEvent, ChangeTrigger, OnChange, OnError, SelectEvent, ValueIssue } from './events';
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
type Callbacks<V extends TSchema> = [V] extends [TNever] ? {
    onChange?: (event: SelectEvent) => void;
    onError?: OnError;
} : {
    onChange?: OnChange<Static<V>>;
    onError?: OnError;
};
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
    validateProps?: (props: Static<P>) => {
        path: string;
        message: string;
    } | null;
    /**
     * The view, rendered with valid props only. It is a React component, so hooks are allowed:
     * write it as a named function, e.g. `render: function SingleSelectView({ props, ctx }) { … }`.
     */
    render: (input: {
        props: Static<P>;
        ctx: RenderContext<Static<V>>;
    }) => ReactNode;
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
/**
 * The only way to build a znode component. It enforces the contract:
 * props are checked (invalid props → `onError` and nothing rendered, never a throw), render errors are caught
 * the same way (the host decides what to show),
 * and every change goes up as one `onChange` carrying the full value.
 */
export declare function defineComponent<P extends TObject, V extends TSchema = TNever>(def: ComponentDefinition<P, V>): ChatComponent<P, V>;
export {};
//# sourceMappingURL=defineComponent.d.ts.map