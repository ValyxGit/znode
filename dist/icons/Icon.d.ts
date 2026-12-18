import { type SVGProps } from 'react';
/** One shape of an icon: its tag and its SVG attributes (React names). */
export type IconNode = readonly [tag: 'path' | 'rect' | 'circle', attrs: Readonly<Record<string, string>>];
/** An icon from src/icons/svg/, as generated into icons.generated.ts. */
export interface IconData {
    readonly viewBox: string;
    readonly nodes: readonly IconNode[];
}
type IconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'ref'> & {
    icon: IconData;
    /** Width and height in px. Icons are drawn on a 16px grid. */
    size?: number | string;
};
/** Renders an icon in `currentColor`; set the colour with a text-* class or `color`. */
declare function Icon({ icon, size, ...rest }: IconProps): import("react").JSX.Element;
export { Icon };
//# sourceMappingURL=Icon.d.ts.map