/**
 * Just enough of the zip format to cut an .xlsx package down before SheetJS reads it.
 *
 * SheetJS turns each part of a package into one string before it parses it, so a sheet's whole XML is in memory
 * however few rows are asked for, and in a browser it inflates with its own JavaScript inflater, twice as slow
 * as the browser's. Here each sheet is inflated by the browser (`DecompressionStream`) as a stream and cut at a
 * row boundary once the rows or bytes it may use are reached, so memory follows the budget, not the file.
 */

/** One file in a zip package: its name and its bytes as stored (compressed when `method` is 8). */
export type ZipEntry = {
  name: string;
  nameBytes: Uint8Array;
  method: number;
  /** Uncompressed size, from the central directory. */
  size: number;
  data: Uint8Array;
};

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_HEADER = 0x04034b50;

/**
 * The files of a zip package, from its central directory. Null for what this reader doesn't handle (zip64,
 * encryption, compression other than deflate, a damaged directory): SheetJS reads those as they are.
 */
export function zipEntries(bytes: Uint8Array): ZipEntry[] | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (at: number) => view.getUint16(at, true);
  const u32 = (at: number) => view.getUint32(at, true);
  if (bytes.length < 22) return null;

  // The end-of-directory record is the last 22 bytes, unless a comment of up to 65,535 bytes follows it.
  let end = -1;
  for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 22 - 0xffff); at -= 1) {
    if (u32(at) === END_OF_DIRECTORY) {
      end = at;
      break;
    }
  }
  if (end < 0) return null;
  const count = u16(end + 10);
  const directory = u32(end + 16);
  if (count === 0xffff || directory === 0xffffffff) return null;

  const names = new TextDecoder();
  const entries: ZipEntry[] = [];
  let at = directory;
  for (let index = 0; index < count; index += 1) {
    if (at + 46 > bytes.length || u32(at) !== DIRECTORY_ENTRY) return null;
    const flags = u16(at + 8);
    const method = u16(at + 10);
    const compressedSize = u32(at + 20);
    const size = u32(at + 24);
    const nameLength = u16(at + 28);
    const local = u32(at + 42);
    if (flags & 1 || (method !== 0 && method !== 8) || local + 30 > bytes.length) return null;
    const nameBytes = bytes.subarray(at + 46, at + 46 + nameLength);
    at += 46 + nameLength + u16(at + 30) + u16(at + 32);

    if (u32(local) !== LOCAL_HEADER) return null;
    const start = local + 30 + u16(local + 26) + u16(local + 28);
    if (start + compressedSize > bytes.length) return null;
    entries.push({
      name: names.decode(nameBytes),
      nameBytes,
      method,
      size,
      data: bytes.subarray(start, start + compressedSize),
    });
  }
  return entries;
}

/** Whether this browser can inflate zip data itself. */
export const canInflate = () => {
  try {
    new DecompressionStream('deflate-raw');
    return true;
  } catch {
    return false;
  }
};

/** An entry's uncompressed bytes as a stream, in pieces of about 64 KB. */
function inflated(entry: ZipEntry): ReadableStream<Uint8Array> {
  let at = 0;
  const source = new ReadableStream<BufferSource>({
    pull(controller) {
      if (at >= entry.data.length) {
        controller.close();
        return;
      }
      // The file's bytes are never a SharedArrayBuffer.
      controller.enqueue(entry.data.subarray(at, (at += 65_536)) as Uint8Array<ArrayBuffer>);
    },
  });
  return entry.method === 0
    ? (source as ReadableStream<Uint8Array>)
    : source.pipeThrough(new DecompressionStream('deflate-raw'));
}

function concat(chunks: Uint8Array[], length = chunks.reduce((sum, chunk) => sum + chunk.length, 0)) {
  const out = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) {
    if (at >= length) break;
    out.set(chunk.subarray(0, length - at), at);
    at += chunk.length;
  }
  return out;
}

/** An entry's uncompressed bytes, or its first `limit` of them. */
export async function entryBytes(entry: ZipEntry, limit = Number.POSITIVE_INFINITY): Promise<Uint8Array> {
  const reader = inflated(entry).getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (length < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    length += value.length;
  }
  if (length >= limit) await reader.cancel();
  return concat(chunks, Math.min(length, limit));
}

/** An entry's text, or the text of its first `limit` bytes. */
export const entryText = async (entry: ZipEntry, limit?: number) =>
  new TextDecoder().decode(await entryBytes(entry, limit));

/**
 * windows-1252 gives every byte one character, so an index in the text is the byte's offset: markup can be
 * found with regular expressions and the bytes around it copied as they are.
 */
const byteText = (bytes: Uint8Array) => new TextDecoder('windows-1252').decode(bytes);

const encoder = new TextEncoder();
const markup = new Map<string, Uint8Array>();
/** Markup (ASCII) as bytes, kept: the same few tags are written for every cell. */
const ascii = (text: string) => {
  let bytes = markup.get(text);
  if (!bytes) markup.set(text, (bytes = encoder.encode(text)));
  return bytes;
};

/** Bytes written into a buffer that grows as needed. */
class ByteWriter {
  bytes = new Uint8Array(1 << 16);
  length = 0;

  write(chunk: Uint8Array) {
    if (this.length + chunk.length > this.bytes.length) {
      const grown = new Uint8Array(Math.max(this.bytes.length * 2, this.length + chunk.length));
      grown.set(this.bytes.subarray(0, this.length));
      this.bytes = grown;
    }
    this.bytes.set(chunk, this.length);
    this.length += chunk.length;
  }

  done() {
    return this.bytes.subarray(0, this.length);
  }
}

/** A shared-strings table as it is in the file: each string's `<si>` content as byte ranges of its XML. */
export type SharedStrings = { bytes: Uint8Array; starts: Uint32Array; ends: Uint32Array; count: number };

/** Finds each string of a shared-strings part, without making a JavaScript string of any of them. */
export async function sharedStrings(entry: ZipEntry): Promise<SharedStrings> {
  const bytes = await entryBytes(entry);
  let starts = new Uint32Array(1024);
  let ends = new Uint32Array(1024);
  let count = 0;
  let open = -1;
  // In pieces, so the whole table is never one string; a tag across two pieces is carried into the next.
  const PIECE = 1 << 20;
  const tag = /<(\/?)(?:[\w.-]+:)?si(?:\s[^>]*?)?(\/?)>/g;
  let carried = 0;
  for (let from = 0; from < bytes.length;) {
    const to = Math.min(bytes.length, from + PIECE);
    const text = byteText(bytes.subarray(from - carried, to));
    const base = from - carried;
    let last = 0;
    tag.lastIndex = 0;
    for (let match = tag.exec(text); match; match = tag.exec(text)) {
      last = match.index + match[0].length;
      if (match[1] === '/') {
        if (open < 0) continue;
        if (count === starts.length) {
          starts = grow(starts);
          ends = grow(ends);
        }
        starts[count] = open;
        ends[count] = base + match.index;
        count += 1;
        open = -1;
      } else if (match[2] === '/') {
        if (count === starts.length) {
          starts = grow(starts);
          ends = grow(ends);
        }
        starts[count] = ends[count] = base + match.index;
        count += 1;
      } else open = base + last;
    }
    // A tag cut off at the end of this piece starts after the last one found: up to 64 bytes are read again.
    carried = to < bytes.length ? Math.min(64, to - base - last) : 0;
    from = to;
  }
  return { bytes, starts, ends, count };
}

function grow(array: Uint32Array) {
  const grown = new Uint32Array(array.length * 2);
  grown.set(array);
  return grown;
}

export type SheetCut = {
  /** The sheet's XML as SheetJS will read it. */
  xml: Uint8Array;
  /** Whether rows were left out. */
  cut: boolean;
  /** Cells kept. */
  cells: number;
  /** Whether a shared-string cell was left as it was, so the shared strings are still needed. */
  sharedLeft: boolean;
};

/**
 * A worksheet's XML up to `rows` rows, `cells` cells and about `bytes` bytes, whichever comes first, always
 * keeping the first row. Rows count by their number, as SheetJS's row limit does. What follows the rows
 * (merges, links, page setup) is left out of a cut sheet.
 *
 * With `strings`, shared-string cells become inline-string cells with the same content. SheetJS keeps two copies
 * of every shared string for the whole read, one of them built a character at a time (about 32 bytes a
 * character in a browser), but only the plain text of an inline string.
 */
export async function rewriteSheet(
  entry: ZipEntry,
  limits: { rows: number; cells: number; bytes: number },
  strings?: SharedStrings,
): Promise<SheetCut> {
  const reader = inflated(entry).getReader();
  const out = new ByteWriter();
  const rowTag = /<(?:([\w.-]+):)?row\b[^>]*?(\/?)>/g;
  const sheetDataEnd = /<\/(?:[\w.-]+:)?sheetData\s*>|<(?:[\w.-]+:)?sheetData\b[^>]*\/>/g;
  const cellTag = /<(?:[\w.-]+:)?c[\s>/]/g;
  const sharedType = /\st=["']s["']/g;
  const sharedCell =
    /<((?:([\w.-]+):)?c)(\s[^>]*?)?\st=["']s["']([^>]*)>\s*<((?:[\w.-]+:)?v)>\s*(\d+)\s*<\/\5>\s*<\/\1>/dg;
  let pending = new Uint8Array(0);
  let rows = 0;
  /** The number of the row last seen. */
  let row = 0;
  let cells = 0;
  let sharedLeft = false;
  let rowsDone = false;

  const writeRow = (bytes: Uint8Array, text: string) => {
    cellTag.lastIndex = 0;
    while (cellTag.exec(text)) cells += 1;
    if (!strings) return out.write(bytes);
    let copied = 0;
    let shared = 0;
    sharedCell.lastIndex = 0;
    for (let match = sharedCell.exec(text); match; match = sharedCell.exec(text)) {
      const index = Number(match[6]);
      if (index >= strings.count) continue;
      const indices = match.indices!;
      const prefix = match[2] ? `${match[2]}:` : '';
      out.write(bytes.subarray(copied, match.index));
      out.write(ascii(`<${match[1]}`));
      if (indices[3]) out.write(bytes.subarray(indices[3][0], indices[3][1]));
      out.write(ascii(' t="inlineStr"'));
      const rest = indices[4] ?? [0, 0];
      out.write(bytes.subarray(rest[0], rest[1]));
      out.write(ascii(`><${prefix}is>`));
      out.write(strings.bytes.subarray(strings.starts[index], strings.ends[index]));
      out.write(ascii(`</${prefix}is></${match[1]}>`));
      copied = match.index + match[0].length;
      shared += 1;
    }
    out.write(bytes.subarray(copied));
    sharedType.lastIndex = 0;
    let typed = 0;
    while (sharedType.exec(text)) typed += 1;
    if (typed > shared) sharedLeft = true;
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      out.write(pending);
      return { xml: out.done(), cut: false, cells, sharedLeft };
    }
    const bytes = pending.length ? concat([pending, value]) : value;
    if (rowsDone) {
      out.write(bytes);
      pending = new Uint8Array(0);
      continue;
    }
    const text = byteText(bytes);
    sheetDataEnd.lastIndex = 0;
    const end = sheetDataEnd.exec(text);
    const rowsEnd = end ? end.index : text.length;
    let at = 0;
    let partial = false;
    rowTag.lastIndex = 0;
    for (;;) {
      const open = rowTag.exec(text);
      if (!open || open.index >= rowsEnd) break;
      let close = open.index + open[0].length;
      if (open[2] !== '/') {
        const closing = `</${open[1] ? `${open[1]}:` : ''}row>`;
        const found = text.indexOf(closing, close);
        if (found < 0) {
          // The rest of the row is in the next piece.
          partial = true;
          break;
        }
        close = found + closing.length;
      }
      // SheetJS keeps rows by number, so a row numbered past the limit is past it however few came before.
      const number = /\sr=["'](\d+)["']/.exec(open[0]);
      row = number ? Number(number[1]) : row + 1;
      if (rows > 0 && (row > limits.rows || cells > limits.cells || out.length > limits.bytes)) {
        await reader.cancel();
        const prefix = open[1] ? `${open[1]}:` : '';
        out.write(ascii(`</${prefix}sheetData></${prefix}worksheet>`));
        return { xml: out.done(), cut: true, cells, sharedLeft };
      }
      out.write(bytes.subarray(at, open.index));
      writeRow(bytes.subarray(open.index, close), text.slice(open.index, close));
      rows += 1;
      at = close;
      rowTag.lastIndex = close;
    }
    if (end && !partial) {
      // Past the last row: the rest is copied as it is.
      rowsDone = true;
      out.write(bytes.subarray(at));
      pending = new Uint8Array(0);
    } else pending = bytes.slice(at);
  }
}

/** A zip package of the entries: SheetJS checks sizes, not checksums, so none are written. */
export function writeZip(entries: readonly Pick<ZipEntry, 'nameBytes' | 'method' | 'size' | 'data'>[]): Uint8Array {
  const localSize = entries.reduce((sum, entry) => sum + 30 + entry.nameBytes.length + entry.data.length, 0);
  const directorySize = entries.reduce((sum, entry) => sum + 46 + entry.nameBytes.length, 0);
  const out = new Uint8Array(localSize + directorySize + 22);
  const view = new DataView(out.buffer);
  // 1 January 1980, the earliest date a zip can hold.
  const DATE = 0x21;
  let at = 0;
  const offsets: number[] = [];
  for (const entry of entries) {
    offsets.push(at);
    view.setUint32(at, LOCAL_HEADER, true);
    view.setUint16(at + 4, 20, true);
    view.setUint16(at + 8, entry.method, true);
    view.setUint16(at + 12, DATE, true);
    view.setUint32(at + 18, entry.data.length, true);
    view.setUint32(at + 22, entry.size, true);
    view.setUint16(at + 26, entry.nameBytes.length, true);
    out.set(entry.nameBytes, at + 30);
    out.set(entry.data, at + 30 + entry.nameBytes.length);
    at += 30 + entry.nameBytes.length + entry.data.length;
  }
  const directory = at;
  entries.forEach((entry, index) => {
    view.setUint32(at, DIRECTORY_ENTRY, true);
    view.setUint16(at + 4, 20, true);
    view.setUint16(at + 6, 20, true);
    view.setUint16(at + 10, entry.method, true);
    view.setUint16(at + 14, DATE, true);
    view.setUint32(at + 20, entry.data.length, true);
    view.setUint32(at + 24, entry.size, true);
    view.setUint16(at + 28, entry.nameBytes.length, true);
    view.setUint32(at + 42, offsets[index], true);
    out.set(entry.nameBytes, at + 46);
    at += 46 + entry.nameBytes.length;
  });
  view.setUint32(at, END_OF_DIRECTORY, true);
  view.setUint16(at + 8, entries.length, true);
  view.setUint16(at + 10, entries.length, true);
  view.setUint32(at + 12, directorySize, true);
  view.setUint32(at + 16, directory, true);
  return out;
}
