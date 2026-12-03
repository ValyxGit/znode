import type {
  AttachmentDescriptor,
  AttachmentKind,
  AttachmentPreviewPayload,
} from "../types/attachments";

const IMAGE_EXTENSIONS = new Set([
  "avif",
  "apng",
  "bmp",
  "gif",
  "ico",
  "jpeg",
  "jpg",
  "png",
  "webp",
]);
const SPREADSHEET_EXTENSIONS = new Set(["xls", "xlsx"]);
const DOCUMENT_EXTENSIONS = new Set(["doc", "docx", "odt", "ppt", "pptx"]);
const ARCHIVE_EXTENSIONS = new Set(["7z", "gz", "rar", "tar", "zip"]);

export type AttachmentAction = "preview" | "download" | "unavailable";

export function getAttachmentExtension(
  attachment: Pick<AttachmentDescriptor, "extension" | "fileName">,
) {
  if (attachment.extension) return attachment.extension.replace(/^\./, "").toLowerCase();
  const cleanName = attachment.fileName.split(/[?#]/, 1)[0] ?? attachment.fileName;
  const dot = cleanName.lastIndexOf(".");
  return dot > -1 ? cleanName.slice(dot + 1).toLowerCase() : "";
}

export function getAttachmentKind(
  attachment: Pick<AttachmentDescriptor, "extension" | "fileName" | "mediaType">,
): AttachmentKind {
  const extension = getAttachmentExtension(attachment);
  const mediaType = attachment.mediaType?.toLowerCase() ?? "";

  if (extension === "pdf" || mediaType === "application/pdf") return "pdf";
  if (IMAGE_EXTENSIONS.has(extension) || (mediaType.startsWith("image/") && extension !== "svg")) {
    return "image";
  }
  if (SPREADSHEET_EXTENSIONS.has(extension)) return "spreadsheet";
  if (extension === "eml" || extension === "msg" || mediaType === "message/rfc822") return "email";
  if (extension === "csv" || mediaType === "text/csv") return "csv";
  if (extension === "html" || extension === "htm" || mediaType === "text/html") return "html";
  if (extension === "txt" || mediaType === "text/plain") return "text";
  if (extension === "svg" || mediaType === "image/svg+xml") return "image";
  if (DOCUMENT_EXTENSIONS.has(extension)) return "document";
  if (ARCHIVE_EXTENSIONS.has(extension)) return "archive";
  return "unknown";
}

export function getAttachmentAction(attachment: AttachmentDescriptor): AttachmentAction {
  if (attachment.previewStatus === "blocked" || attachment.previewStatus === "unavailable") {
    return attachment.downloadUrl ? "download" : "unavailable";
  }
  if (attachment.previewStatus === "processing") return "unavailable";
  if (attachment.previewUrl || attachment.previewPayload) return "preview";
  return attachment.downloadUrl ? "download" : "unavailable";
}

export function splitVisibleAttachments(attachments: readonly AttachmentDescriptor[], limit = 5) {
  const visible = attachments.slice(0, Math.max(0, limit));
  return { visible, hiddenCount: Math.max(attachments.length - visible.length, 0) };
}

export function formatAttachmentSize(sizeBytes?: number) {
  if (sizeBytes === undefined) return undefined;
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${Math.round(sizeBytes / 1024)} KB`;
  return `${(sizeBytes / 1024 / 1024).toFixed(1)} MB`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderPayload(payload: AttachmentPreviewPayload) {
  if (payload.kind === "email") {
    const rows = [
      ["From", payload.from],
      ["To", payload.to],
      ...(payload.cc ? [["Cc", payload.cc]] : []),
      ...(payload.date ? [["Date", payload.date]] : []),
      ["Subject", payload.subject],
    ];
    return `<dl>${rows
      .map(
        ([label, value]) =>
          `<div class="meta-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`,
      )
      .join("")}</dl><pre>${escapeHtml(payload.body)}</pre>`;
  }

  if (payload.kind === "spreadsheet") {
    const heading = payload.sheetName
      ? `<p class="eyebrow">${escapeHtml(payload.sheetName)}</p>`
      : "";
    const header = `<thead><tr>${payload.columns
      .map((column) => `<th scope="col">${escapeHtml(column)}</th>`)
      .join("")}</tr></thead>`;
    const body = `<tbody>${payload.rows
      .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
      .join("")}</tbody>`;
    const note = payload.truncated
      ? '<p class="notice">Preview limited to the first rows. Download the original for the complete workbook.</p>'
      : "";
    return `${heading}${note}<div class="table-wrap"><table>${header}${body}</table></div>`;
  }

  return `${payload.subtitle ? `<p class="eyebrow">${escapeHtml(payload.subtitle)}</p>` : ""}<pre>${escapeHtml(payload.content)}</pre>`;
}

export function buildAttachmentPreviewHtml(
  attachment: Pick<AttachmentDescriptor, "fileName" | "previewPayload">,
) {
  if (!attachment.previewPayload) return "";
  const payload = attachment.previewPayload;
  const title = payload.kind === "email" ? payload.subject : payload.title;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:" />
  <title>${escapeHtml(attachment.fileName)}</title>
  <style>
    :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f8fafc; color: #111827; }
    header { position: sticky; top: 0; padding: 16px 24px; background: rgba(255,255,255,.96); border-bottom: 1px solid #e5e7eb; }
    main { max-width: 1120px; margin: 24px auto; padding: 24px; background: white; border: 1px solid #e5e7eb; border-radius: 10px; }
    h1 { margin: 0; font-size: 16px; line-height: 24px; }
    h2 { margin: 0 0 16px; font-size: 22px; line-height: 30px; }
    .eyebrow, .notice { color: #6b7280; font-size: 13px; line-height: 20px; }
    .notice { padding: 10px 12px; background: #f3f4f6; border-radius: 6px; }
    dl { margin: 0 0 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 16px; }
    .meta-row { display: grid; grid-template-columns: 80px minmax(0,1fr); gap: 12px; padding: 3px 0; }
    dt { color: #6b7280; } dd { margin: 0; overflow-wrap: anywhere; }
    pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 14px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; }
    .table-wrap { overflow: auto; border: 1px solid #e5e7eb; border-radius: 8px; }
    table { border-collapse: collapse; min-width: 100%; font-size: 13px; }
    th, td { padding: 10px 12px; border-right: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb; text-align: left; white-space: nowrap; }
    th { position: sticky; top: 0; background: #f9fafb; font-weight: 600; }
    tr:last-child td { border-bottom: 0; }
  </style>
</head>
<body>
  <header><h1>${escapeHtml(attachment.fileName)}</h1></header>
  <main><h2>${escapeHtml(title)}</h2>${renderPayload(payload)}</main>
</body>
</html>`;
}

export function getAttachmentHref(attachment: AttachmentDescriptor) {
  if (attachment.previewUrl) return attachment.previewUrl;
  return attachment.downloadUrl;
}
