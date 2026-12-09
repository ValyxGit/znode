import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const SkeletonPropsSchema = displayProps({
  lines: Type.Optional(Type.Integer({ minimum: 1, maximum: 10, description: 'Placeholder lines. Default 3.' })),
  label: Type.Optional(Type.String({ description: 'Read by screen readers. Default "Loading…".' })),
});

export type SkeletonProps = Static<typeof SkeletonPropsSchema>;

export const skeletonMeta: ComponentMeta = {
  description: 'Pulsing placeholder lines while content loads.',
  whenToUse: "The host shows it while a card's data is still loading.",
  llm: false,
};
