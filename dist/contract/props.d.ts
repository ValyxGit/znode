import { type TObject, type TProperties, type TSchema } from '@sinclair/typebox';
/** Props shared by every field: a component that holds a value. */
export declare function fieldProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P, valueDescription?: string): TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: V extends import("@sinclair/typebox").TOptional<infer S extends TSchema> ? import("@sinclair/typebox").TOptional<S> : import("@sinclair/typebox").Ensure<import("@sinclair/typebox").TOptional<V>>;
} & P>;
/** `fieldProps` for a field where the user picks from choices (radio, checkbox, list): it must start with none picked. */
export declare function choiceFieldProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P): TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: V extends import("@sinclair/typebox").TOptional<infer S extends TSchema> ? import("@sinclair/typebox").TOptional<S> : import("@sinclair/typebox").Ensure<import("@sinclair/typebox").TOptional<V>>;
} & P>;
/** Props shared by every action: a control that sends its `value` with trigger `commit` (e.g. Button). */
export declare function actionProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P): TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: V extends import("@sinclair/typebox").TOptional<infer S extends TSchema> ? import("@sinclair/typebox").TOptional<S> : import("@sinclair/typebox").Ensure<import("@sinclair/typebox").TOptional<V>>;
} & P>;
/** Props for display components: they show data and report only errors. */
export declare function displayProps<P extends TProperties>(properties: P): TObject<P>;
/** One choice in a list. Every component with choices uses this shape. */
export declare const OptionSchema: TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>;
/** ISO calendar date YYYY-MM-DD. */
export declare const IsoDateString: import("@sinclair/typebox").TString;
/** Mark a prop as host-supplied: left out of the LLM metadata, filled by zoolander. */
export declare const hostSupplied: {
    readonly 'x-host': true;
};
/** Mark part of a value as sensitive: zoolander must not forward it to the model. */
export declare const sensitive: {
    readonly 'x-sensitive': true;
};
//# sourceMappingURL=props.d.ts.map