import type { AttachmentDescriptor } from "../types/attachments";

/** Only the existing same-origin attachment contract can supply embedded originals.
 * Never render an arbitrary URL as active HTML, even when its filename says PDF. */
export function getEmbeddedAttachmentSource(attachment: AttachmentDescriptor, origin: string) {
  if (attachment.previewStatus && attachment.previewStatus !== "ready") return undefined;
  const mediaType = attachment.mediaType?.toLowerCase();
  const kind =
    mediaType === "application/pdf"
      ? "pdf"
      : mediaType && /^image\/(png|jpeg|gif|webp|avif|bmp)$/.test(mediaType)
        ? "image"
        : [
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              "application/vnd.ms-excel",
              "text/csv",
            ].includes(mediaType ?? "")
          ? "spreadsheet"
          : mediaType === "message/rfc822"
            ? "email"
            : mediaType === "text/plain"
              ? "text"
              : undefined;
  if (!kind || !attachment.previewUrl) return undefined;
  try {
    const url = new URL(attachment.previewUrl, origin);
    const allowed =
      (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "blob:") &&
      url.origin === origin;
    if (!allowed) return undefined;
    return { kind, url: url.href } as const;
  } catch {
    return undefined;
  }
}

export function getOriginalAttachmentDownload(
  attachment: AttachmentDescriptor,
  origin = "https://attachment.invalid",
) {
  if (
    attachment.previewStatus === "blocked" ||
    (attachment.version?.startsWith("demo-") && attachment.version !== "demo-file-v1")
  )
    return undefined;
  if (!attachment.downloadUrl) return undefined;
  try {
    const url = new URL(attachment.downloadUrl, origin);
    return ["http:", "https:", "blob:"].includes(url.protocol) && url.origin === origin
      ? attachment.downloadUrl
      : undefined;
  } catch {
    return undefined;
  }
}

export function isAttachmentPreviewUnavailable(attachment: AttachmentDescriptor, origin: string) {
  if (attachment.previewStatus === "blocked" || attachment.previewStatus === "processing")
    return false;
  return (
    attachment.previewStatus === "unavailable" ||
    (!attachment.previewPayload && !getEmbeddedAttachmentSource(attachment, origin))
  );
}

export function getImagePreviewGeometry(
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
  rotation: number,
  zoom?: number,
) {
  const sideways = rotation % 2 !== 0;
  const boundsWidth = sideways ? height : width;
  const boundsHeight = sideways ? width : height;
  const fit = Math.min(
    Math.max(1, viewportWidth) / boundsWidth,
    Math.max(1, viewportHeight) / boundsHeight,
    1,
  );
  const scale = zoom === undefined ? fit : zoom / 100;
  return {
    width: width * scale,
    height: height * scale,
    frameWidth: boundsWidth * scale,
    frameHeight: boundsHeight * scale,
    percent: Math.round(scale * 100),
  };
}

export function getAttachmentSearchText(attachment: AttachmentDescriptor) {
  const payload = attachment.previewPayload;
  if (!payload) return "";
  if (payload.kind === "email")
    return [payload.from, payload.to, payload.cc, payload.date, payload.subject, payload.body]
      .filter(Boolean)
      .join("\n");
  if (payload.kind === "spreadsheet")
    return [payload.title, payload.sheetName, ...payload.columns, ...payload.rows.flat()]
      .filter(Boolean)
      .join("\n");
  return [payload.title, payload.subtitle, payload.content].filter(Boolean).join("\n");
}

export function countAttachmentMatches(text: string, query: string) {
  const search = query.trim().toLocaleLowerCase();
  if (!search) return 0;
  return text.toLocaleLowerCase().split(search).length - 1;
}
