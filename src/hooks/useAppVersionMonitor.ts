import { useCallback, useEffect, useRef, useState } from "react";

import {
  APP_VERSION_CHANNEL,
  APP_VERSION_STORAGE_KEY,
  clearAppliedAppUpdateParam,
  createAppUpdateUrl,
  createAppVersionManifestUrl,
  createAppVersionSignal,
  isAppUpdateAvailable,
  parseAppBuildMetadataText,
  parseAppVersionSignal,
  parseAppVersionSignalText,
  type AppBuildMetadata,
} from "../lib/appVersion";

const CHECK_INTERVAL_MS = 5 * 60 * 1000;
const CHECK_JITTER_MS = 30 * 1000;
const CHECK_TIMEOUT_MS = 10 * 1000;

export interface AppVersionMonitor {
  updateAvailable: boolean;
  isOnline: boolean;
  isRefreshing: boolean;
  dismiss: () => void;
  refresh: () => void;
}

export function useAppVersionMonitor(): AppVersionMonitor {
  const [activeBuild, setActiveBuild] = useState<AppBuildMetadata | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dismissedBuildIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD) return;

    const appliedUrl = clearAppliedAppUpdateParam(window.location.href, __VALYX_BUILD__.buildId);
    if (appliedUrl) window.history.replaceState(window.history.state, "", appliedUrl);
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || __VALYX_BUILD__.updatePolicy === "disabled") return;

    let disposed = false;
    let channel: BroadcastChannel | null = null;
    const controllers = new Set<AbortController>();

    const acceptActiveBuild = (metadata: AppBuildMetadata, publish: boolean) => {
      if (disposed) return;
      if (metadata.updatePolicy === "disabled") {
        setActiveBuild(null);
        return;
      }
      if (!isAppUpdateAvailable(__VALYX_BUILD__, metadata)) return;
      if (metadata.buildId === dismissedBuildIdRef.current) return;

      setActiveBuild((current) => current ?? metadata);
      if (!publish) return;

      const signal = createAppVersionSignal(metadata);
      try {
        channel?.postMessage(signal);
      } catch {
        // The storage event remains the fallback when a channel cannot post.
      }
      try {
        window.localStorage.setItem(APP_VERSION_STORAGE_KEY, JSON.stringify(signal));
      } catch {
        // Storage may be unavailable in privacy-restricted browsing contexts.
      }
    };

    const checkForUpdate = async () => {
      if (disposed || document.visibilityState === "hidden" || !navigator.onLine) return;

      const controller = new AbortController();
      controllers.add(controller);
      const timeout = window.setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

      try {
        const response = await fetch(
          createAppVersionManifestUrl(
            window.location.origin,
            import.meta.env.BASE_URL,
            `${Date.now()}`,
          ),
          {
            cache: "no-store",
            credentials: "omit",
            referrerPolicy: "no-referrer",
            signal: controller.signal,
          },
        );
        if (!response.ok) return;

        const metadata = parseAppBuildMetadataText(await response.text());
        if (metadata) acceptActiveBuild(metadata, true);
      } catch {
        // A failed check is not evidence that the loaded build is stale.
      } finally {
        window.clearTimeout(timeout);
        controllers.delete(controller);
      }
    };

    try {
      channel = new BroadcastChannel(APP_VERSION_CHANNEL);
      channel.onmessage = (event: MessageEvent<unknown>) => {
        const signal = parseAppVersionSignal(event.data);
        if (signal) acceptActiveBuild(signal.metadata, false);
      };
    } catch {
      channel = null;
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== APP_VERSION_STORAGE_KEY || !event.newValue) return;
      const signal = parseAppVersionSignalText(event.newValue);
      if (signal) acceptActiveBuild(signal.metadata, false);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void checkForUpdate();
    };
    const onFocus = () => void checkForUpdate();
    const onOnline = () => {
      setIsOnline(true);
      void checkForUpdate();
    };
    const onOffline = () => setIsOnline(false);
    const onPageShow = () => void checkForUpdate();
    const onPreloadError = () => void checkForUpdate();

    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("vite:preloadError", onPreloadError);

    const interval = window.setInterval(
      () => void checkForUpdate(),
      CHECK_INTERVAL_MS + Math.floor(Math.random() * CHECK_JITTER_MS),
    );
    void checkForUpdate();

    return () => {
      disposed = true;
      window.clearInterval(interval);
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
      channel?.close();
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("vite:preloadError", onPreloadError);
    };
  }, []);

  const refresh = useCallback(() => {
    if (!activeBuild || !navigator.onLine) return;
    setIsRefreshing(true);
    window.location.replace(createAppUpdateUrl(window.location.href, activeBuild.buildId));
  }, [activeBuild]);

  const dismiss = useCallback(() => {
    if (!activeBuild) return;
    dismissedBuildIdRef.current = activeBuild.buildId;
    setActiveBuild(null);
  }, [activeBuild]);

  return {
    updateAvailable: activeBuild !== null,
    isOnline,
    isRefreshing,
    dismiss,
    refresh,
  };
}
