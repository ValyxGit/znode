import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const EmailMessagePropsSchema: import("@sinclair/typebox").TObject<{
    subject: import("@sinclair/typebox").TString;
    senderName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    senderEmail: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    received: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    message: import("@sinclair/typebox").TString;
}>;
export type EmailMessageProps = Static<typeof EmailMessagePropsSchema>;
export declare const emailMessageMeta: ComponentMeta;
//# sourceMappingURL=EmailMessage.schema.d.ts.map