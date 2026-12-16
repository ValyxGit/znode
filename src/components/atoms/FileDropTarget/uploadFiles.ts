import { useEffect, useRef, useState } from 'react';
import type { ValueIssue } from '@/contract';
import type { FileItem, UploadTarget } from './FileDropTarget.schema';

type UploadResponse = { error?: unknown; message?: unknown; data?: { id?: unknown } } | null;

/** The host's headers, without Content-Type: the browser must set it, with the multipart boundary. */
function requestHeaders(headers: UploadTarget['headers']): Record<string, string> | undefined {
  if (!headers) return undefined;
  return Object.fromEntries(Object.entries(headers).filter(([name]) => name.toLowerCase() !== 'content-type'));
}

/** A refused upload. `shown` is the text for the user: the server's own `message`, when it sent one. */
export class UploadError extends Error {
  constructor(
    message: string,
    readonly shown?: string,
  ) {
    super(message);
    this.name = 'UploadError';
  }
}

/**
 * Sends one file to `baseUrl + href` as multipart field `file`, with the user's cookies and the host's `headers`.
 * Resolves to the id the API returns in `data.id`. Rejects with an UploadError when it answers with an error: its
 * `message` is the API's `error` code or `message`, and `shown` is the API's `message`, written for the user.
 */
export async function uploadFile(file: File, target: UploadTarget, signal?: AbortSignal): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch(`${target.baseUrl ?? ''}${target.href}`, {
    method: target.method ?? 'POST',
    headers: requestHeaders(target.headers),
    body: form,
    credentials: 'include',
    signal,
  });
  const body = (await response.json().catch(() => null)) as UploadResponse;
  const id = body?.data?.id;
  if (response.ok && !body?.error && typeof id === 'string' && id) return id;
  // A success's `message` (e.g. "File uploaded") would mislead, so it is shown only when the server refused the file.
  const refused = !response.ok || Boolean(body?.error);
  const shown = refused && typeof body?.message === 'string' && body.message.trim() ? body.message.trim() : undefined;
  throw new UploadError(
    (typeof body?.error === 'string' && body.error) || shown || `the server answered ${response.status}`,
    shown,
  );
}

/** With an `upload`, a file without an `id` has not reached the server yet, so the value is not ready. */
export function pendingUploadIssues(value: readonly FileItem[], upload: UploadTarget | undefined): ValueIssue[] {
  if (!upload) return [];
  return value.flatMap((file, index) =>
    file.id ? [] : [{ path: `/${index}`, message: `${file.name} is still uploading.` }],
  );
}

type Options = {
  upload: UploadTarget | undefined;
  initial: FileItem[];
  /** Called with the full list whenever it changes, including when an upload finishes or fails. */
  onValue: (files: FileItem[]) => void;
};

/**
 * The file list of an upload field. Without `upload`, picked files keep their File for the host. With it, each picked
 * file is listed as `{ name, size, type }`, sent at once, and gets its `id` when the server answers; a failed file
 * leaves the list with a message. Removing or replacing a file cancels its upload.
 */
export function useFileUploads({ upload, initial, onValue }: Options) {
  const [files, setFiles] = useState<FileItem[]>(initial);
  const [uploading, setUploading] = useState<ReadonlySet<string>>(() => new Set());
  const [failure, setFailure] = useState<string | null>(null);
  const current = useRef(files);
  const inFlight = useRef(new Map<string, AbortController>());
  const latest = useRef({ upload, onValue });
  latest.current = { upload, onValue };

  useEffect(() => {
    const requests = inFlight.current;
    return () => {
      for (const controller of requests.values()) controller.abort();
      requests.clear();
    };
  }, []);

  const syncUploading = () => setUploading(new Set(inFlight.current.keys()));

  function commit(next: FileItem[]) {
    current.current = next;
    setFiles(next);
    latest.current.onValue(next);
  }

  function send(file: File, target: UploadTarget) {
    const controller = new AbortController();
    inFlight.current.set(file.name, controller);
    const settle = () => {
      const mine = inFlight.current.get(file.name) === controller;
      if (mine) inFlight.current.delete(file.name);
      syncUploading();
      return mine && !controller.signal.aborted;
    };
    uploadFile(file, target, controller.signal).then(
      (id) => {
        if (!settle()) return;
        commit(
          current.current.map((item) =>
            item.name === file.name ? { name: item.name, size: item.size, type: item.type, id } : item,
          ),
        );
      },
      (error: unknown) => {
        if (!settle()) return;
        // The server's message already names the file and says what to do; anything else gets the file's name.
        const shown = error instanceof UploadError ? error.shown : undefined;
        setFailure(
          shown ?? `${file.name} was not uploaded: ${error instanceof Error ? error.message : String(error)}.`,
        );
        commit(current.current.filter((item) => item.name !== file.name));
      },
    );
  }

  /** Sets the list. `picked` are new Files in it, which are uploaded when there is an `upload`. */
  function change(next: FileItem[], picked: File[] = []) {
    const replaced = new Set(picked.map((file) => file.name));
    for (const [name, controller] of inFlight.current) {
      if (replaced.has(name) || !next.some((item) => item.name === name)) {
        controller.abort();
        inFlight.current.delete(name);
      }
    }
    if (picked.length) setFailure(null);
    commit(next);
    const target = latest.current.upload;
    if (target) for (const file of picked) send(file, target);
    syncUploading();
  }

  /** The list item for a picked file: with an `upload` it holds data only, without one it carries the File. */
  function itemFor(file: File): FileItem {
    const base = { name: file.name, size: file.size, type: file.type };
    return latest.current.upload ? base : { ...base, file };
  }

  return { files, uploading, failure, change, itemFor };
}
