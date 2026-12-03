import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

export function useSessionSelection<T>(
  key: string,
): [T | null, Dispatch<SetStateAction<T | null>>] {
  const [value, setValue] = useState<T | null>(() => {
    try {
      const stored = sessionStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      if (value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
    } catch {
      // Session persistence is best-effort; in-memory navigation still works.
    }
  }, [key, value]);
  return [value, setValue];
}
