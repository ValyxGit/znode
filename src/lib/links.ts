/**
 * The only link to a file that card JSON may carry: Valyx's file route on its own API, as a path. The model can write
 * cards, so the pattern is what stops it putting any other link (another host, a script) in front of the user.
 */
export const FILE_SRC_PATTERN = '^/aiWorkflow/documents/file\\?documentRef=\\S+$';

/** Schemes that run code when a link is followed, instead of opening or downloading something. */
const SCRIPT_SCHEMES = new Set(['javascript:', 'vbscript:']);

/**
 * Why `url` can't be used as a link to a file, as the end of a sentence about the prop ("must be a URL."), or null
 * when it can. Any scheme is allowed (http(s), blob:, data:,
 * a path on the page's own origin, …) except one that would run a script. Parsed as the browser would, so
 * `" JavaScript:…"` or `"java\tscript:…"` are caught too.
 */
export function fileLinkProblem(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url, globalThis.location?.href ?? 'http://localhost/');
  } catch {
    return 'must be a URL.';
  }
  if (SCRIPT_SCHEMES.has(parsed.protocol)) return 'must be a link to a file, not a script.';
  return null;
}

/** `validateProps` for a component with an optional `downloadUrl`: a script link or a non-URL is invalid props. */
export function checkDownloadUrl({ downloadUrl }: { downloadUrl?: string }): { path: string; message: string } | null {
  const problem = downloadUrl === undefined ? null : fileLinkProblem(downloadUrl);
  return problem ? { path: '/downloadUrl', message: `"downloadUrl" ${problem}` } : null;
}
