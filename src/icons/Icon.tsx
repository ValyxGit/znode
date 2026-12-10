import { createElement, type SVGProps } from 'react';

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
function Icon({ icon, size = 16, ...rest }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox={icon.viewBox} fill="none" {...rest}>
      {icon.nodes.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}

export { Icon };
