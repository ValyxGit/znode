import type { RefObject } from "react";

export function useDataRefreshMotion<T>(
  _target: RefObject<HTMLElement>,
  _pending: boolean,
  _data: T,
  _error?: string,
) {
  /* motion disabled in library build */
}