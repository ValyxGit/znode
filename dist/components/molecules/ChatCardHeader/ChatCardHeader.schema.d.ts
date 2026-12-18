import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const ChatCardHeaderPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    icon: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<import("@sinclair/typebox").TLiteral<"alert" | "calculator" | "calendar" | "check" | "file" | "lock" | "mail" | "search" | "task" | "upload" | "workflow">[]>>;
}>;
export type ChatCardHeaderProps = Static<typeof ChatCardHeaderPropsSchema>;
export declare const chatCardHeaderMeta: ComponentMeta;
//# sourceMappingURL=ChatCardHeader.schema.d.ts.map