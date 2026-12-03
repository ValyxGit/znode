import { useCallback, useEffect, useRef, useState } from "react";
import { searchScenarioFailures } from "../features/search/fixtures";

type DeliveryStatus = "idle" | "loading" | "error";

/** Stateful local deliveries: retries preserve visible results; obsolete work is discarded. */
export function useSearchScenarioDelivery(
  workspaceId: string,
  query: string,
  key: string,
  enabled: boolean,
) {
  const failures = searchScenarioFailures(workspaceId, query);
  const sessionKey = JSON.stringify([key, enabled]);
  const currentKey = useRef(sessionKey);
  currentKey.current = sessionKey;
  const [source, setSource] = useState({ key: sessionKey, status: "unavailable" });
  const [append, setAppend] = useState<{ key: string; status: DeliveryStatus }>({
    key: sessionKey,
    status: "idle",
  });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pendingPage = useRef<(() => void) | null>(null);
  const failedPageKey = useRef("");
  const pageInFlight = useRef(false);

  useEffect(() => {
    pageInFlight.current = false;
    pendingPage.current = null;
    failedPageKey.current = "";
    const activeTimers = timers.current;
    return () => activeTimers.splice(0).forEach(clearTimeout);
  }, [sessionKey]);

  const sourceStatus: "unavailable" | "retrying" | undefined =
    !failures.partialSource || !enabled
      ? undefined
      : source.key === sessionKey && source.status === "ready"
        ? undefined
        : source.key === sessionKey && source.status === "retrying"
          ? "retrying"
          : "unavailable";
  const appendStatus = append.key === sessionKey ? append.status : "idle";

  function retrySource() {
    if (sourceStatus !== "unavailable") return;
    setSource({ key: sessionKey, status: "retrying" });
    timers.current.push(
      setTimeout(() => {
        if (currentKey.current === sessionKey) setSource({ key: sessionKey, status: "ready" });
      }, 650),
    );
  }

  const requestPage = useCallback(
    (commit: () => void) => {
      if (!enabled || pageInFlight.current) return;
      if (!failures.appendFailure) {
        commit();
        return;
      }
      pageInFlight.current = true;
      pendingPage.current = commit;
      setAppend({ key: sessionKey, status: "loading" });
      timers.current.push(
        setTimeout(() => {
          if (currentKey.current !== sessionKey) return;
          pageInFlight.current = false;
          if (failedPageKey.current !== sessionKey) {
            failedPageKey.current = sessionKey;
            setAppend({ key: sessionKey, status: "error" });
          } else {
            pendingPage.current = null;
            commit();
            setAppend({ key: sessionKey, status: "idle" });
          }
        }, 450),
      );
    },
    [enabled, failures.appendFailure, sessionKey],
  );

  return {
    sourceStatus,
    retrySource,
    appendStatus,
    requestPage,
    retryPage: () => {
      if (pendingPage.current) requestPage(pendingPage.current);
    },
  };
}
