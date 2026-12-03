export type AttachmentKind =
  | "pdf"
  | "image"
  | "spreadsheet"
  | "email"
  | "csv"
  | "html"
  | "text"
  | "document"
  | "archive"
  | "unknown";

export type AttachmentPreviewStatus = "ready" | "processing" | "blocked" | "unavailable";

export type AttachmentPreviewPayload =
  | {
      kind: "document";
      title: string;
      subtitle?: string;
      content: string;
    }
  | {
      kind: "email";
      from: string;
      to: string;
      cc?: string;
      date?: string;
      subject: string;
      body: string;
    }
  | {
      kind: "spreadsheet";
      title: string;
      sheetName?: string;
      columns: string[];
      rows: string[][];
      truncated?: boolean;
    };

/**
 * Frontend attachment contract. In production, previewUrl and downloadUrl must
 * be stable same-origin authorization endpoints, never permanent storage URLs.
 */
export interface AttachmentDescriptor {
  id: string;
  fileName: string;
  sizeBytes?: number;
  mediaType?: string;
  extension?: string;
  version?: string;
  previewStatus?: AttachmentPreviewStatus;
  previewUrl?: string;
  downloadUrl?: string;
  previewPayload?: AttachmentPreviewPayload;
}
