import { createRecentOperationsStore } from "./model/recentOperations";

export { createRecentOperationsStore } from "./model/recentOperations";
export { applyOperationToDocument } from "./model/commitRecentOperation";
export type {
  RecentOperation,
  RecentOperationDocument,
  RecentOperationScope,
} from "./model/recentOperations";

/** Shared across listing navigation; records stay scoped to their originating workspace. */
export const recentOperationsStore = createRecentOperationsStore();
