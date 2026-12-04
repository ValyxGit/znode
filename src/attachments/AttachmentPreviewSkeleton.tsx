import type { AttachmentKind } from '@/types/attachments';
import { Skeleton } from '@/primitives/skeleton';

/** The same paper shape is retained while a PDF is fetched and its pages are painted. */
export function AttachmentDocumentSkeleton({ kind = 'pdf' }: { kind?: AttachmentKind }) {
  const spreadsheet = kind === 'spreadsheet' || kind === 'csv';
  return (
    <div
      aria-hidden="true"
      className={`mx-auto w-full max-w-3xl bg-card p-6 shadow-card sm:p-10 ${kind === 'pdf' ? 'aspect-[210/297]' : 'min-h-96 rounded-card border border-neutral-200'}`}
    >
      <Skeleton className="mb-3 h-7 w-1/2 rounded-control bg-neutral-200 motion-reduce:animate-none" />
      <Skeleton className="h-4 w-2/3 rounded-control bg-neutral-100 motion-reduce:animate-none" />
      <div className="my-6 border-t border-neutral-200" />
      {spreadsheet ? (
        <div className="overflow-hidden rounded-control border border-neutral-200">
          {Array.from({ length: 7 }, (_, row) => (
            <div
              key={row}
              className={`grid grid-cols-4 gap-4 p-3 ${row === 0 ? 'bg-neutral-50' : 'border-t border-neutral-200'}`}
            >
              {Array.from({ length: 4 }, (_, column) => (
                <Skeleton
                  key={column}
                  className="h-3 w-full rounded-control bg-neutral-200 motion-reduce:animate-none"
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <Skeleton className="h-4 w-3/4 rounded-control bg-neutral-200 motion-reduce:animate-none" />
          <Skeleton className="h-4 w-full rounded-control bg-neutral-100 motion-reduce:animate-none" />
          <Skeleton className="h-4 w-5/6 rounded-control bg-neutral-100 motion-reduce:animate-none" />
          <Skeleton className="h-4 w-2/3 rounded-control bg-neutral-100 motion-reduce:animate-none" />
          <div className="pt-6">
            <Skeleton className="h-4 w-4/5 rounded-control bg-neutral-100 motion-reduce:animate-none" />
          </div>
        </div>
      )}
    </div>
  );
}

export function AttachmentPreviewSkeleton({
  kind = 'pdf',
  padded = true,
  label = 'Loading document…',
}: {
  kind?: AttachmentKind;
  padded?: boolean;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={`min-h-0 min-w-0 flex-1 overflow-hidden ${kind === 'pdf' ? 'bg-neutral-100' : 'bg-neutral-50'} ${padded ? 'p-4 sm:p-8' : ''}`}
    >
      <span className="sr-only">{label}</span>
      {kind === 'image' ? (
        <div className="grid h-full min-h-80 place-items-center" aria-hidden="true">
          <Skeleton className="aspect-[4/3] w-full max-w-3xl rounded-card bg-neutral-200 motion-reduce:animate-none" />
        </div>
      ) : (
        <AttachmentDocumentSkeleton kind={kind} />
      )}
    </div>
  );
}
