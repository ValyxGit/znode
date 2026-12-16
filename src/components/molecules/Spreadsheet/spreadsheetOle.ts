/**
 * Just enough of the OLE compound file format ([MS-CFB]) to take the workbook stream out of an .xls file.
 *
 * In a browser SheetJS copies every stream of the container into a plain array of numbers, about 30 bytes of
 * memory a byte of file, before it reads a cell. Given only the workbook stream as bytes, it reads the records
 * in place.
 */

const SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const END_OF_CHAIN = 0xfffffffe;
const NO_STREAM = 0xffffffff;

export type OleStream =
  /** The workbook stream. */
  | { type: 'workbook'; bytes: Uint8Array }
  /** An encrypted .xlsx, which comes in a container too. */
  | { type: 'encrypted' }
  /** No workbook stream, or a container this reader doesn't follow: SheetJS reads the file as it is. */
  | { type: 'other' };

export function oleWorkbook(file: Uint8Array): OleStream {
  try {
    return readContainer(file);
  } catch {
    return { type: 'other' };
  }
}

function readContainer(file: Uint8Array): OleStream {
  if (file.length < 512 || SIGNATURE.some((byte, index) => file[index] !== byte)) return { type: 'other' };
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const u16 = (at: number) => view.getUint16(at, true);
  const u32 = (at: number) => view.getUint32(at, true);

  const sectorSize = 1 << u16(0x1e);
  const miniSectorSize = 1 << u16(0x20);
  if (sectorSize !== 512 && sectorSize !== 4096) return { type: 'other' };
  const sectorCount = Math.floor((file.length - sectorSize) / sectorSize) + 1;
  const sectorAt = (sector: number) => (sector + 1) * sectorSize;
  const perSector = sectorSize / 4;

  // The FAT's own sectors: 109 listed in the header, the rest in a chain of DIFAT sectors.
  const fatSectors: number[] = [];
  for (let index = 0; index < 109; index += 1) {
    const sector = u32(0x4c + index * 4);
    if (sector < sectorCount) fatSectors.push(sector);
  }
  for (let sector = u32(0x44), hops = 0; sector < sectorCount && hops < sectorCount; hops += 1) {
    for (let index = 0; index < perSector - 1; index += 1) {
      const listed = u32(sectorAt(sector) + index * 4);
      if (listed < sectorCount) fatSectors.push(listed);
    }
    sector = u32(sectorAt(sector) + (perSector - 1) * 4);
  }
  const next = (sector: number) => {
    const fat = fatSectors[Math.floor(sector / perSector)];
    if (fat === undefined) return END_OF_CHAIN;
    const at = sectorAt(fat) + (sector % perSector) * 4;
    return at + 4 <= file.length ? u32(at) : END_OF_CHAIN;
  };
  /** A chain's sectors, in order; a chain that loops or leaves the file ends there. */
  const chain = (start: number) => {
    const sectors: number[] = [];
    for (let sector = start; sector < sectorCount && sectors.length < sectorCount; sector = next(sector)) {
      sectors.push(sector);
    }
    return sectors;
  };
  const read = (sectors: number[], size: number) => {
    const out = new Uint8Array(size);
    let at = 0;
    for (const sector of sectors) {
      if (at >= size) break;
      const from = sectorAt(sector);
      const length = Math.min(sectorSize, size - at, file.length - from);
      if (length <= 0) break;
      out.set(file.subarray(from, from + length), at);
      at += length;
    }
    return at === size ? out : null;
  };

  // Directory entries are 128 bytes: a UTF-16 name, its length, the type, then the start and size.
  const directory = chain(u32(0x30)).flatMap((sector) =>
    Array.from({ length: sectorSize / 128 }, (_, index) => sectorAt(sector) + index * 128),
  );
  const entries = directory
    .filter((at) => at + 128 <= file.length)
    .map((at) => {
      const nameLength = Math.max(0, Math.min(64, u16(at + 64)) - 2);
      let name = '';
      for (let index = 0; index < nameLength; index += 2) name += String.fromCharCode(u16(at + index));
      return { name: name.toLowerCase(), type: file[at + 66], start: u32(at + 116), size: u32(at + 120) };
    });
  if (entries.some(({ name }) => name === 'encryptioninfo' || name === 'encryptedpackage'))
    return { type: 'encrypted' };
  const workbook = entries.find(({ name, type }) => type === 2 && (name === 'workbook' || name === 'book'));
  if (!workbook || workbook.start === NO_STREAM) return { type: 'other' };

  // Streams under the cutoff (4,096 bytes) live in the mini stream, in 64-byte sectors.
  if (workbook.size < u32(0x38)) {
    const root = entries[0];
    const mini = root && read(chain(root.start), root.size);
    if (!mini) return { type: 'other' };
    const miniFat = read(chain(u32(0x3c)), u32(0x40) * sectorSize);
    if (!miniFat) return { type: 'other' };
    const miniView = new DataView(miniFat.buffer);
    const out = new Uint8Array(workbook.size);
    let at = 0;
    for (let sector = workbook.start, hops = 0; at < workbook.size && hops < miniFat.length / 4; hops += 1) {
      const from = sector * miniSectorSize;
      const length = Math.min(miniSectorSize, workbook.size - at);
      if (from + length > mini.length) return { type: 'other' };
      out.set(mini.subarray(from, from + length), at);
      at += length;
      if (sector * 4 + 4 > miniFat.length) break;
      sector = miniView.getUint32(sector * 4, true);
    }
    return at === workbook.size ? { type: 'workbook', bytes: out } : { type: 'other' };
  }
  const bytes = read(chain(workbook.start), workbook.size);
  return bytes ? { type: 'workbook', bytes } : { type: 'other' };
}
