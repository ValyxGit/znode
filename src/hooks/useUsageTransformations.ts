import { useWorkspacePersistedState } from "./useWorkspacePersistedState";
import { PERSIST_PREFIX } from "./usePersistedState";
import { legacyWorkspaceTransformations, type UsageTransformation } from "../features/billing";

function initialTransformations(workspaceId: string): UsageTransformation[] {
  try {
    const legacy: unknown = JSON.parse(
      localStorage.getItem(PERSIST_PREFIX + "usageTransformationSchemaV1") || "{}",
    );
    return legacyWorkspaceTransformations(legacy, workspaceId);
  } catch {
    return [];
  }
}

export function useUsageTransformations(workspaceId: string) {
  return useWorkspacePersistedState<UsageTransformation[]>(
    "usageTransformationsV1",
    workspaceId,
    initialTransformations,
  );
}
