import { type ValueIssue } from '@/contract';
/** Each recipient must be an email address or the `value` of one of `roles`. Paths are under `basePath`. */
export declare function recipientIssues(recipients: readonly string[], roles: readonly {
    value: string;
}[] | undefined, basePath?: string): ValueIssue[];
/** Split typed or pasted text into candidate addresses: commas, semicolons and whitespace separate them. */
export declare function splitAddresses(text: string): string[];
/**
 * Email addresses as chips (Figma "Email builder": 24px neutral chips with a remove ✕) and a field for more.
 * Only valid addresses become chips; anything else stays in the field with a message. Adding or removing
 * a chip commits the full list. Never submits.
 */
export declare const RecipientInput: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TString]>>>;
} & {
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    options: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>>;
    roles: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>>;
    maxItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"boxed">, import("@sinclair/typebox").TLiteral<"row">]>>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TString]>>>;
//# sourceMappingURL=RecipientInput.d.ts.map