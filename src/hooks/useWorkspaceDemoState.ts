import { useState, type Dispatch, type SetStateAction } from 'react';

export function useWorkspaceDemoState<T>(
  _key: string,
  initial: T,
  _fallback: T[] = [],
): [T, Dispatch<SetStateAction<T>>] {
  return useState<T>(initial);
}
