import type { TSchema } from '@sinclair/typebox';
import { type ValueError } from '@sinclair/typebox/value';
/**
 * Turns a TypeBox error into a sentence a person can act on, for `onError`'s `message`. The JSON comes from the
 * agent, so the message names the prop as it is written there and says what was expected and what came instead,
 * e.g. `Unknown prop "title". Allowed props: fieldName, label, …` rather than TypeBox's "Unexpected property".
 */
/** `/options/2/label` → `options[2].label`. */
export declare function propPath(pointer: string): string;
/**
 * The message for one props error. Pass the component's `root` props schema, so a value inside a host-only or
 * sensitive part is described by its kind only.
 */
export declare function propsErrorMessage(error: ValueError, root?: TSchema): string;
//# sourceMappingURL=propsErrorMessage.d.ts.map