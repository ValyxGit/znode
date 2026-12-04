import { useEffect, useRef, useState } from 'react';
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy, type RenderTask } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Button } from '@/primitives/button';
import { AttachmentDocumentSkeleton, AttachmentPreviewSkeleton } from './AttachmentPreviewSkeleton';

GlobalWorkerOptions.workerSrc = workerUrl;

function PdfPage({ document, number }: { document: PDFDocumentProxy; number: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const [rendered, setRendered] = useState(false);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let rendering: RenderTask | undefined;
    let generation = 0;
    let visible = false;
    const render = async () => {
      if (!visible || disposed) return;
      const current = ++generation;
      rendering?.cancel();
      try {
        const page = await document.getPage(number);
        if (disposed || current !== generation) return;
        const width = Math.min(container.clientWidth, 768);
        const scale = width / page.getViewport({ scale: 1 }).width;
        const viewport = page.getViewport({
          scale: scale * Math.min(window.devicePixelRatio || 1, 2),
        });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        rendering = page.render({ canvas, viewport });
        await rendering.promise;
        if (!disposed && current === generation) setRendered(true);
        const content = await page.getTextContent();
        if (!disposed && current === generation) {
          setText(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
          setError(false);
        }
      } catch (reason) {
        if (
          !disposed &&
          current === generation &&
          !(reason instanceof Error && reason.name === 'RenderingCancelledException')
        )
          setError(true);
      }
    };
    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) void render();
      },
      { rootMargin: '400px' },
    );
    intersection.observe(container);
    const resize = new ResizeObserver(() => {
      if (visible) void render();
    });
    resize.observe(container);
    return () => {
      disposed = true;
      generation++;
      rendering?.cancel();
      intersection.disconnect();
      resize.disconnect();
    };
  }, [document, number]);
  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-3xl bg-white shadow-card"
      aria-busy={!rendered && !error}
    >
      {!rendered && !error && <AttachmentDocumentSkeleton />}
      <canvas
        ref={canvasRef}
        className={rendered ? 'block h-auto w-full' : 'absolute inset-0 h-auto w-full opacity-0'}
        aria-label={`Page ${number}`}
        role="img"
      />
      <p className="sr-only">{`Page ${number}: ${text}`}</p>
      {error && (
        <p className="p-4 text-p-sm text-danger-600" role="alert">
          This page could not be rendered. Download the file to view it.
        </p>
      )}
    </div>
  );
}

export default function AttachmentPdfPreview({ src, fileName }: { src: string; fileName: string }) {
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let disposed = false;
    setDocument(undefined);
    setError(false);
    const loading = getDocument({ url: src, enableXfa: false });
    void loading.promise
      .then((pdf) => {
        if (!disposed) setDocument(pdf);
      })
      .catch(() => {
        if (!disposed) setError(true);
      });
    return () => {
      disposed = true;
      void loading.destroy();
    };
  }, [src, attempt]);
  return (
    <div
      className="min-h-0 min-w-0 flex-1 overflow-auto bg-neutral-100 p-4 sm:p-8"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={`PDF preview: ${fileName}`}
    >
      {error ? (
        <div className="py-8 text-center" role="alert">
          <p className="text-p-sm text-foreground">This PDF could not be opened.</p>
          <Button variant="secondary" className="mt-3" onClick={() => setAttempt((value) => value + 1)}>
            Retry
          </Button>
        </div>
      ) : !document ? (
        <AttachmentPreviewSkeleton padded={false} />
      ) : (
        <div className="flex flex-col gap-6">
          {Array.from({ length: Math.min(document.numPages, 100) }, (_, index) => (
            <PdfPage key={index} document={document} number={index + 1} />
          ))}
          {document.numPages > 100 && (
            <p className="text-center text-p-sm text-neutral-500">
              The first 100 pages are shown. Download the full document for the remaining pages.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
