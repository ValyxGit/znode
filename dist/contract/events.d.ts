import { type Static } from '@sinclair/typebox';
/**
 * The two events every component sends up. zoolander's master card listens for both
 * and stores them against `fieldName`; it never needs to know what happened inside.
 */
/** `input`: the value is still being edited (typing, toggling). `commit`: a deliberate choice (pick an option, press a button). */
export declare const ChangeTriggerSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"input">, import("@sinclair/typebox").TLiteral<"commit">]>;
export type ChangeTrigger = Static<typeof ChangeTriggerSchema>;
/** One reason the current value is not valid (e.g. required but empty, end before start). */
export declare const ValueIssueSchema: import("@sinclair/typebox").TObject<{
    path: import("@sinclair/typebox").TString;
    message: import("@sinclair/typebox").TString;
}>;
export type ValueIssue = Static<typeof ValueIssueSchema>;
export declare const ChangeEventSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    component: import("@sinclair/typebox").TString;
    value: import("@sinclair/typebox").TUnknown;
    trigger: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"input">, import("@sinclair/typebox").TLiteral<"commit">]>;
    valid: import("@sinclair/typebox").TBoolean;
    issues: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        path: import("@sinclair/typebox").TString;
        message: import("@sinclair/typebox").TString;
    }>>>;
}>;
export type ChangeEvent<V = unknown> = Omit<Static<typeof ChangeEventSchema>, 'value'> & {
    value: V;
};
export declare const ErrorKindSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"props">, import("@sinclair/typebox").TLiteral<"runtime">]>;
export type ErrorKind = Static<typeof ErrorKindSchema>;
export declare const ErrorEventSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    component: import("@sinclair/typebox").TString;
    componentChain: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    kind: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"props">, import("@sinclair/typebox").TLiteral<"runtime">]>;
    path: import("@sinclair/typebox").TString;
    message: import("@sinclair/typebox").TString;
}>;
export type ErrorEvent = Static<typeof ErrorEventSchema>;
export type OnChange<V = unknown> = (event: ChangeEvent<V>) => void;
export type OnError = (event: ErrorEvent) => void;
//# sourceMappingURL=events.d.ts.map