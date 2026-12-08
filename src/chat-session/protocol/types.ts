export type { ComponentErrorPayload } from './ChatPropsValidationError';

export type BlockChange = {
  blockId: string;
  event: string;
  payload: unknown;
  timestamp: string;
};

export type InteractionBlockSpec = {
  blockId: string;
  /** Named export resolved from the chat block registry. */
  component: string;
  props?: Record<string, unknown>;
  awaitUser?: boolean;
  outputEvents?: string[];
  /** Alias used in legacy samples */
  outputs?: string[];
  children?: InteractionBlockSpec[];
};

export type InteractionCardSpec = {
  cardId: string;
  turnId?: string;
  header?: Record<string, unknown>;
  children: InteractionBlockSpec[];
  submit?: {
    blockId: string;
    label: string;
    variant?: 'primary' | 'secondary';
    disabledUntilDirty?: boolean;
  };
};

export type InteractionSubmission = {
  cardId: string;
  turnId?: string;
  changes: BlockChange[];
};
