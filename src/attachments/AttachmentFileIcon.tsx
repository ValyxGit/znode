import { HugeiconsIcon } from "@hugeicons/react";
import {
  Csv02Icon,
  File01Icon,
  FileArchiveIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileUnknownIcon,
  HtmlFile02Icon,
  Mail01Icon,
  Pdf02Icon,
} from "@hugeicons-pro/core-stroke-standard";

import { getAttachmentExtension, getAttachmentKind } from "@/lib/attachments";
import type { AttachmentDescriptor } from "@/types/attachments";

type IconType = Parameters<typeof HugeiconsIcon>[0]["icon"];

const ICONS: Record<ReturnType<typeof getAttachmentKind>, IconType> = {
  pdf: Pdf02Icon,
  image: FileImageIcon,
  spreadsheet: FileSpreadsheetIcon,
  email: Mail01Icon,
  csv: Csv02Icon,
  html: HtmlFile02Icon,
  text: File01Icon,
  document: File01Icon,
  archive: FileArchiveIcon,
  unknown: FileUnknownIcon,
};

const CHIP_ICONS: Record<string, string> = {
  pdf: "pdf",
  png: "png",
  jpg: "jpg",
  jpeg: "jpg",
  svg: "svg",
  xlsx: "xlsx",
  xls: "xls",
  doc: "doc",
  docx: "doc",
  csv: "csv",
  eml: "eml",
};

export function AttachmentFileIcon({
  attachment,
  size = 16,
  presentation = "default",
}: {
  attachment: Pick<AttachmentDescriptor, "extension" | "fileName" | "mediaType">;
  size?: number;
  presentation?: "default" | "chip";
}) {
  const kind = getAttachmentKind(attachment);
  const chipIcon = CHIP_ICONS[getAttachmentExtension(attachment)];
  if (presentation === "chip" && chipIcon)
    return (
      <img
        src={`/attachments/file-types/${chipIcon}.svg`}
        alt=""
        aria-hidden="true"
        className="shrink-0 dark:invert"
      />
    );
  return (
    <HugeiconsIcon
      aria-hidden="true"
      icon={ICONS[kind]}
      size={size}
      className="shrink-0 text-neutral-500"
    />
  );
}
