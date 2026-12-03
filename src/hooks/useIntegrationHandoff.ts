import { useEffect, useRef, useState } from "react";
export interface IntegrationHandoff {
  provider: string;
  url: string;
  phase: "awaiting-return" | "unconfirmed";
}

/** Focus/return only confirms navigation. It never confirms a provider connection. */
export function useIntegrationHandoff(scope: string) {
  const [handoff, setHandoff] = useState<IntegrationHandoff | null>(null);
  const departed = useRef(false);
  useEffect(() => {
    setHandoff(null);
    departed.current = false;
  }, [scope]);
  useEffect(() => {
    const away = () => {
      departed.current = true;
    };
    const returned = () => {
      if (!departed.current) return;
      departed.current = false;
      setHandoff((current) => (current ? { ...current, phase: "unconfirmed" } : null));
    };
    const visibility = () => {
      if (document.hidden) away();
      else returned();
    };
    window.addEventListener("blur", away);
    window.addEventListener("focus", returned);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", away);
      window.removeEventListener("focus", returned);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const start = (provider: string, url: string) => {
    departed.current = false;
    setHandoff({ provider, url, phase: "awaiting-return" });
  };
  const returned = () =>
    setHandoff((current) => (current ? { ...current, phase: "unconfirmed" } : null));
  const cancel = () => {
    departed.current = false;
    setHandoff(null);
  };
  return { handoff, start, returned, cancel };
}
