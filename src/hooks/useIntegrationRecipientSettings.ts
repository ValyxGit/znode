import { useCallback, useEffect, useState } from "react";
import { migrateHindwareCollection } from "../shared/workspaceSeedPolicy";
import {
  commitIntegrationSettings,
  INTEGRATION_SETTINGS_KEY,
  readIntegrationSettings,
  type IntegrationRecipientSettings,
} from "../lib/integrationSettingsStorage";

function read() {
  try {
    const values = readIntegrationSettings(window.localStorage);
    return {
      values: migrateHindwareCollection(
        "fileFailureRecipientsByWorkspaceV1",
        INTEGRATION_SETTINGS_KEY,
        values,
        window.localStorage,
      ),
      error: false,
    };
  } catch {
    return { values: {} as IntegrationRecipientSettings, error: true };
  }
}

/** Dedicated immediate persistence; this key must not also use the debounced hook. */
export function useIntegrationRecipientSettings(workspaceId: string) {
  const [state, setState] = useState(read);
  const reload = useCallback(() => {
    const next = read();
    setState(next);
    return !next.error;
  }, []);
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key === INTEGRATION_SETTINGS_KEY || event.key === null) reload();
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [reload]);
  const commit = (key: string, ids: string[]) => {
    const next = commitIntegrationSettings(window.localStorage, workspaceId, key, ids, {
      value: state.values[workspaceId]?.[key],
    });
    setState({ values: next, error: false });
  };
  return { values: state.values[workspaceId] ?? {}, error: state.error, reload, commit };
}
