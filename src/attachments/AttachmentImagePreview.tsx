import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  RotateRight01Icon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from "@hugeicons-pro/core-stroke-standard";
import { getImagePreviewGeometry } from "@/lib/attachment-preview";
import { Button } from "@/primitives/button";
import { AttachmentPreviewSkeleton } from "./AttachmentPreviewSkeleton";

const zoomLevels = [25, 50, 75, 100, 125, 150, 200];

/** Runtime dimensions account for rotated bounds so every edge stays scrollable. */
export function AttachmentImagePreview({
  src,
  fileName,
  initialScroll,
  onScroll,
}: {
  src: string;
  fileName: string;
  initialScroll: number;
  onScroll: (position: number) => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 480 });
  const [viewport, setViewport] = useState({ width: 640, height: 480 });
  const [zoom, setZoom] = useState<number>();
  const [rotation, setRotation] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    element.scrollTop = initialScroll;
    const observer = new ResizeObserver(([entry]) =>
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [initialScroll]);
  const geometry = getImagePreviewGeometry(
    size.width,
    size.height,
    viewport.width,
    viewport.height,
    rotation,
    zoom,
  );
  const smaller = [...zoomLevels].reverse().find((level) => level < geometry.percent);
  const larger = zoomLevels.find((level) => level > geometry.percent);
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        className="flex flex-wrap items-center justify-center gap-2 border-b border-neutral-200 bg-background px-4 py-2"
        role="group"
        aria-label="Image controls"
      >
        <Button
          size="icon-sm"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={smaller === undefined || state !== "ready"}
          onClick={() => setZoom(smaller)}
        >
          <HugeiconsIcon icon={ZoomOutAreaIcon} size={16} />
        </Button>
        <span className="min-w-12 text-center text-p-sm text-neutral-500">
          {zoom === undefined ? "Fit" : `${geometry.percent}%`}
        </span>
        <Button
          size="icon-sm"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={larger === undefined || state !== "ready"}
          onClick={() => setZoom(larger)}
        >
          <HugeiconsIcon icon={ZoomInAreaIcon} size={16} />
        </Button>
        <Button
          size="sm"
          disabled={state !== "ready"}
          onClick={() => {
            setZoom(undefined);
            setRotation(0);
          }}
        >
          Fit image
        </Button>
        <Button
          size="icon-sm"
          aria-label="Rotate image clockwise"
          title="Rotate image clockwise"
          disabled={state !== "ready"}
          onClick={() => setRotation((current) => (current + 1) % 4)}
        >
          <HugeiconsIcon icon={RotateRight01Icon} size={16} />
        </Button>
      </div>
      <div
        ref={viewportRef}
        onScroll={(event) => onScroll(event.currentTarget.scrollTop)}
        tabIndex={0}
        aria-label="Scrollable image preview"
        className="relative min-h-0 flex-1 overflow-auto bg-neutral-50 p-4 sm:p-8"
      >
        {state === "error" ? (
          <div className="flex min-h-full flex-col items-center justify-center gap-3" role="alert">
            <p className="text-p-sm font-medium text-foreground">Couldn't load this image</p>
            <Button
              variant="secondary"
              onClick={() => {
                setState("loading");
                setAttempt((current) => current + 1);
              }}
            >
              Retry preview
            </Button>
          </div>
        ) : (
          <div className="grid min-h-full w-max min-w-full place-items-center">
            <div
              className="relative"
              style={{ width: geometry.frameWidth, height: geometry.frameHeight }}
            >
              <img
                key={attempt}
                src={src}
                alt={fileName}
                referrerPolicy="no-referrer"
                className="absolute top-1/2 left-1/2 max-w-none"
                style={{
                  width: geometry.width,
                  height: geometry.height,
                  transform: `translate(-50%, -50%) rotate(${rotation * 90}deg)`,
                }}
                onLoad={(event) => {
                  setSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  });
                  setState("ready");
                }}
                onError={() => setState("error")}
              />
            </div>
          </div>
        )}
        {state === "loading" && (
          <div className="absolute inset-0 flex">
            <AttachmentPreviewSkeleton kind="image" label="Loading image…" />
          </div>
        )}
      </div>
    </div>
  );
}
