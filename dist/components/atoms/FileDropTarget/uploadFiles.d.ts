import type { ValueIssue } from '@/contract';
import type { FileItem, UploadTarget } from './FileDropTarget.schema';
/** A refused upload. `shown` is the text for the user: the server's own `message`, when it sent one. */
export declare class UploadError extends Error {
    readonly shown?: string | undefined;
    constructor(message: string, shown?: string | undefined);
}
/**
 * Sends one file to `baseUrl + href` as multipart field `file`, with the user's cookies and the host's `headers`.
 * Resolves to the id the API returns in `data.id`. Rejects with an UploadError when it answers with an error: its
 * `message` is the API's `error` code or `message`, and `shown` is the API's `message`, written for the user.
 */
export declare function uploadFile(file: File, target: UploadTarget, signal?: AbortSignal): Promise<string>;
/** With an `upload`, a file without an `id` has not reached the server yet, so the value is not ready. */
export declare function pendingUploadIssues(value: readonly FileItem[], upload: UploadTarget | undefined): ValueIssue[];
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
export declare function useFileUploads({ upload, initial, onValue }: Options): {
    files: {
        name: string;
        size: number;
        type: string;
        id?: string | undefined;
        file?: any;
    }[];
    uploading: ReadonlySet<string>;
    failure: string | null;
    change: (next: FileItem[], picked?: File[]) => void;
    itemFor: (file: File) => FileItem;
};
export {};
//# sourceMappingURL=uploadFiles.d.ts.map