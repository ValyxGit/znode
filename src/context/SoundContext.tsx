import { createContext, useCallback, useContext, type ReactNode } from "react";

type SoundContextValue = {
  enabled: boolean;
  play: (cue: string, options?: unknown) => { stop: () => void } | undefined;
};

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  play: () => undefined,
});

export function SoundProvider({ children }: { children: ReactNode }) {
  const play = useCallback((_cue: string) => undefined, []);
  return (
    <SoundContext.Provider value={{ enabled: false, play }}>{children}</SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}