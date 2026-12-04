/**
 * Minimal Hugeicons Pro–shaped icon for local/Storybook when Pro packages are absent.
 * @hugeicons/react expects an array of [tag, attrs] with optional attrs.opacity.
 */
export const hugeiconsStubIcon = [
  [
    'path',
    {
      key: '0',
      d: 'M4 12h16',
      stroke: 'currentColor',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
  ],
] as const;

export type HugeiconsStubIcon = typeof hugeiconsStubIcon;
