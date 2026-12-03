import { useEffect, useState } from "react";
import type { AttachmentPreviewPayload } from "@/types/attachments";
import { Button } from "@/primitives/button";
import { AttachmentPreviewContent } from "./AttachmentPreviewContent";
import { AttachmentPreviewSkeleton } from "./AttachmentPreviewSkeleton";

export default function AttachmentSourcePreview({
  src,
  kind,
  fileName,
}: {
  src: string;
  kind: "spreadsheet" | "email" | "text";
  fileName: string;
}) {
  const [sheets, setSheets] = useState<AttachmentPreviewPayload[]>([]);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setSheets([]);
    setSelected(0);
    setError(false);
    void (async () => {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) throw new Error("File unavailable");
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength > 10 * 1024 * 1024) throw new Error("File too large");
      let payloads: AttachmentPreviewPayload[];
      if (kind === "spreadsheet") {
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(bytes, { type: "array", cellText: true, cellFormula: false });
        payloads = workbook.SheetNames.map((name) => {
          const rows = XLSX.utils.sheet_to_json<string[]>(workbook.Sheets[name], {
            header: 1,
            raw: false,
            defval: "",
            blankrows: false,
          });
          return {
            kind: "spreadsheet",
            title: fileName,
            sheetName: name,
            columns: rows[0] ?? [],
            rows: rows.slice(1, 201),
            truncated: rows.length > 201,
          };
        });
      } else {
        const text = new TextDecoder().decode(bytes);
        if (kind === "email") {
          const [headers, ...body] = text.replace(/\r\n/g, "\n").split("\n\n");
          const header = (name: string) =>
            headers
              .split("\n")
              .find((line) => line.toLowerCase().startsWith(`${name}:`))
              ?.slice(name.length + 1)
              .trim() ?? "";
          payloads = [
            {
              kind: "email",
              from: header("from"),
              to: header("to"),
              subject: header("subject") || fileName,
              date: header("date"),
              body: body.join("\n\n"),
            },
          ];
        } else payloads = [{ kind: "document", title: fileName, content: text }];
      }
      if (!controller.signal.aborted) setSheets(payloads);
    })().catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [src, kind, fileName, attempt]);
  if (error)
    return (
      <div className="flex-1 bg-neutral-50 p-8 text-center" role="alert">
        <p className="text-p-sm text-foreground">This file could not be opened.</p>
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Retry
        </Button>
      </div>
    );
  if (!sheets.length)
    return <AttachmentPreviewSkeleton kind={kind === "spreadsheet" ? "spreadsheet" : "document"} />;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {sheets.length > 1 && (
        <div
          className="flex shrink-0 flex-wrap gap-2 border-b border-neutral-200 bg-background p-3"
          aria-label="Workbook sheets"
        >
          {sheets.map((sheet, index) => (
            <Button
              key={index}
              size="sm"
              variant={index === selected ? "secondary" : "ghost"}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              {sheet.kind === "spreadsheet" ? sheet.sheetName : index + 1}
            </Button>
          ))}
        </div>
      )}
      <AttachmentPreviewContent
        key={selected}
        attachment={{ id: "source-content", fileName, previewPayload: sheets[selected] }}
        query=""
        textSize="default"
        initialScroll={0}
        onScroll={() => {}}
      />
    </div>
  );
}
