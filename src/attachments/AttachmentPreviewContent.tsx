import { lazy, Suspense, useEffect, useRef } from "react";
import errorIllustration from "@/assets/illustrations/attachment-preview-error-ui.webp";
import unavailableIllustration from "@/assets/illustrations/attachment-preview-unavailable-ui.webp";
import type { AttachmentDescriptor } from "@/types/attachments";
import {
  getEmbeddedAttachmentSource,
  getOriginalAttachmentDownload,
  isAttachmentPreviewUnavailable,
} from "@/lib/attachment-preview";
import { Button } from "@/primitives/button";
import { DataGrid, type ColumnDef } from "@/primitives/data-grid";
import { AttachmentImagePreview } from "./AttachmentImagePreview";
import { AttachmentPreviewSkeleton } from "./AttachmentPreviewSkeleton";
import { getAttachmentKind } from "@/lib/attachments";

const AttachmentPdfPreview = lazy(() => import("./AttachmentPdfPreview"));
const AttachmentSourcePreview = lazy(() => import("./AttachmentSourcePreview"));

export function HighlightedText({ text, query }: { text: string; query: string }) {
  const search = query.trim().toLocaleLowerCase();
  if (!search) return <>{text}</>;
  const pieces = [];
  let start = 0;
  let index = text.toLocaleLowerCase().indexOf(search);
  while (index !== -1) {
    pieces.push(text.slice(start, index));
    pieces.push(
      <mark key={index} className="rounded-chip bg-warning-100 text-warning-700">
        {text.slice(index, index + search.length)}
      </mark>,
    );
    start = index + search.length;
    index = text.toLocaleLowerCase().indexOf(search, start);
  }
  pieces.push(text.slice(start));
  return <>{pieces}</>;
}

export function AttachmentPreviewContent({
  attachment,
  query,
  textSize,
  initialScroll,
  onScroll,
  showError = false,
  onRetry,
}: {
  attachment: AttachmentDescriptor;
  query: string;
  textSize: "small" | "default" | "large";
  initialScroll: number;
  onScroll: (position: number) => void;
  showError?: boolean;
  onRetry?: () => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const embedded = getEmbeddedAttachmentSource(attachment, window.location.origin);
  const payload = attachment.previewPayload;
  const status = attachment.previewStatus;
  const blocked = status === "blocked";
  const preparing = status === "processing";
  const unavailable = isAttachmentPreviewUnavailable(attachment, window.location.origin);
  const downloadUrl = getOriginalAttachmentDownload(attachment, window.location.origin);
  const fontClass =
    textSize === "small" ? "text-p-sm" : textSize === "large" ? "text-p-lg" : "text-p-md";

  useEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = initialScroll;
  }, [initialScroll]);

  const message = blocked ? "This file was blocked by a security check" : undefined;
  if (showError && !blocked)
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-neutral-50 p-8">
        <div className="flex w-full max-w-sm flex-col items-start text-left">
          <img
            src={errorIllustration}
            alt=""
            aria-hidden="true"
            width={112}
            height={112}
            className="-ml-7 mb-4 size-28 object-contain"
          />
          <p className="text-p-sm font-medium text-foreground" role="alert">
            Preview couldn’t load
          </p>
          <p className="mt-2 text-p-sm text-neutral-500">
            {downloadUrl
              ? "Something went wrong while opening this file. Retry or download it to view on your device."
              : "Something went wrong while opening this file. Try again."}
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Button variant="secondary" onClick={onRetry}>
              Retry
            </Button>
            {downloadUrl && (
              <Button variant="secondary" asChild className="gap-2">
                <a href={downloadUrl} download={attachment.fileName}>
                  <img
                    src="/attachments/preview-header/download.svg"
                    alt=""
                    aria-hidden="true"
                    className="shrink-0 dark:invert"
                  />
                  Download
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  if (preparing)
    return (
      <AttachmentPreviewSkeleton kind={getAttachmentKind(attachment)} label="Preparing preview…" />
    );
  if (unavailable)
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-neutral-50 p-8">
        <div className="flex w-full max-w-sm flex-col items-start text-left">
          <img
            src={unavailableIllustration}
            alt=""
            aria-hidden="true"
            width={112}
            height={112}
            className="-ml-6 mb-4 size-28 object-contain"
          />
          <p className="text-p-sm font-medium text-foreground" role="status">
            Preview not available
          </p>
          <p className="mt-2 text-p-sm text-neutral-500">
            {downloadUrl
              ? "Download this file to view it on your device."
              : "This file cannot be previewed or downloaded right now."}
          </p>
          {downloadUrl ? (
            <Button variant="secondary" asChild className="mt-6 gap-2">
              <a href={downloadUrl} download={attachment.fileName}>
                <img
                  src="/attachments/preview-header/download.svg"
                  alt=""
                  aria-hidden="true"
                  className="shrink-0 dark:invert"
                />
                Download
              </a>
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled
              className="mt-6"
              title="File download is unavailable"
            >
              Download
            </Button>
          )}
        </div>
      </div>
    );
  if (message)
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center bg-neutral-50 p-8">
        <div className="max-w-md text-center" role="status">
          <p className="text-p-sm font-medium text-foreground">{message}</p>
          <p className="mt-2 text-p-sm text-neutral-500">
            You can continue reviewing the other attachments.
          </p>
        </div>
      </div>
    );

  if (embedded?.kind === "image")
    return (
      <AttachmentImagePreview
        src={embedded.url}
        fileName={attachment.fileName}
        initialScroll={initialScroll}
        onScroll={onScroll}
      />
    );

  if (embedded)
    return (
      <Suspense fallback={<AttachmentPreviewSkeleton kind={getAttachmentKind(attachment)} />}>
        {embedded.kind === "pdf" ? (
          <AttachmentPdfPreview src={embedded.url} fileName={attachment.fileName} />
        ) : (
          <AttachmentSourcePreview
            src={embedded.url}
            kind={embedded.kind}
            fileName={attachment.fileName}
          />
        )}
      </Suspense>
    );

  const renderPayload = () => {
    if (!payload) return null;
    const heading = payload.kind === "email" ? payload.subject : payload.title;
    return (
      <article
        className={`mx-auto w-full max-w-3xl rounded-card border border-neutral-200 bg-card p-6 shadow-card sm:p-10 ${fontClass}`}
        aria-label="Attachment content"
      >
        <h2 className="mb-2 text-p-md font-medium text-foreground">
          <HighlightedText text={heading} query={query} />
        </h2>
        {payload.kind === "email" ? (
          <>
            <dl className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-neutral-200 pb-6 text-p-sm">
              {[
                ["From", payload.from],
                ["To", payload.to],
                ...(payload.cc ? [["Cc", payload.cc]] : []),
                ...(payload.date ? [["Date", payload.date]] : []),
              ].map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-neutral-500">{label}</dt>
                  <dd className="break-words text-foreground">
                    <HighlightedText text={value} query={query} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-wrap break-words text-foreground">
              <HighlightedText text={payload.body} query={query} />
            </p>
          </>
        ) : payload.kind === "spreadsheet" ? (
          <>
            {payload.sheetName && (
              <p className="mb-4 text-p-sm text-neutral-500">
                <HighlightedText text={payload.sheetName} query={query} />
              </p>
            )}
            {payload.truncated && (
              <p className="mb-4 rounded-control border border-warning-200 bg-warning-100 p-3 text-p-sm text-warning-700">
                Limited preview · Only the supplied rows are shown.
              </p>
            )}
            <DataGrid<string[]>
              data={payload.rows}
              columns={payload.columns.map((column, index): ColumnDef<string[], unknown> => ({
                id: String(index),
                accessorFn: (row) => row[index] ?? "",
                header: () => <HighlightedText text={column} query={query} />,
                cell: ({ getValue }) => <HighlightedText text={String(getValue())} query={query} />,
              }))}
              enableRowSelection={false}
              enableSorting={false}
              enableColumnControls={false}
              enableColumnResizing={false}
              enableColumnPinning={false}
              enableColumnOrdering={false}
              enablePagination={false}
              autoHeight
            />
          </>
        ) : (
          <>
            {payload.subtitle && (
              <p className="mb-6 border-b border-neutral-200 pb-6 text-p-sm text-neutral-500">
                <HighlightedText text={payload.subtitle} query={query} />
              </p>
            )}
            <p className="whitespace-pre-wrap break-words text-foreground">
              <HighlightedText text={payload.content} query={query} />
            </p>
          </>
        )}
      </article>
    );
  };

  return (
    <div
      ref={viewportRef}
      onScroll={(event) => onScroll(event.currentTarget.scrollTop)}
      className="min-h-0 min-w-0 flex-1 overflow-auto bg-neutral-50 p-4 sm:p-8"
      tabIndex={0}
      aria-label="Scrollable attachment preview"
    >
      {renderPayload()}
    </div>
  );
}
