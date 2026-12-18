import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const VerificationCodeValueSchema: import("@sinclair/typebox").TString;
export declare const VerificationCodePropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    challenge: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    length: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    numeric: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>;
export type VerificationCodeProps = Static<typeof VerificationCodePropsSchema>;
export declare const verificationCodeMeta: ComponentMeta;
//# sourceMappingURL=VerificationCode.schema.d.ts.map