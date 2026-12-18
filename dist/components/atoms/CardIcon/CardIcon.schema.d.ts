import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const CardIconNameSchema: import("@sinclair/typebox").TUnion<import("@sinclair/typebox").TLiteral<"alert" | "calculator" | "calendar" | "check" | "file" | "lock" | "mail" | "search" | "task" | "upload" | "workflow">[]>;
export declare const CardIconPropsSchema: import("@sinclair/typebox").TObject<{
    icon: import("@sinclair/typebox").TUnion<import("@sinclair/typebox").TLiteral<"alert" | "calculator" | "calendar" | "check" | "file" | "lock" | "mail" | "search" | "task" | "upload" | "workflow">[]>;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type CardIconProps = Static<typeof CardIconPropsSchema>;
export declare const cardIconMeta: ComponentMeta;
//# sourceMappingURL=CardIcon.schema.d.ts.map