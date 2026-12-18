import type { HTMLAttributes } from 'react';
import { type VariantProps } from 'class-variance-authority';
export declare const agentChatCard = "min-w-0 rounded-card border border-border bg-card shadow-card";
/** Padded in-thread card chrome (atoms/molecules/organisms). */
export declare const chatCardPadded = "min-w-0 rounded-card border border-border bg-card shadow-card space-y-3 p-4";
declare const chatCardSurfaceVariants: (props?: ({
    density?: "default" | "padded" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export type ChatCardSurfaceProps = HTMLAttributes<HTMLElement> & VariantProps<typeof chatCardSurfaceVariants> & {
    as?: 'div' | 'section' | 'article';
};
declare function ChatCardSurface({ as: Comp, density, className, ...props }: ChatCardSurfaceProps): import("react").JSX.Element;
declare namespace ChatCardSurface {
    var displayName: string;
}
export { ChatCardSurface };
//# sourceMappingURL=ChatCardSurface.d.ts.map