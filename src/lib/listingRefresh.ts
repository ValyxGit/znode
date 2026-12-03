export const LISTING_REFRESH_EVENT = "valyx:listing-refresh";

/** Refresh the named table without navigating or remounting its page. */
export function requestListingRefresh(scope: string) {
  window.dispatchEvent(new CustomEvent(LISTING_REFRESH_EVENT, { detail: scope }));
}
