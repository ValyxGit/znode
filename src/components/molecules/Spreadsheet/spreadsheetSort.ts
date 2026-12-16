import type { SortColumn } from './sheetCells';

export type SortDirection = 'ascending' | 'descending';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

// "1234", "1,234.5", "1,00,000" (Indian grouping), ".5". A lone "1,5" stays text: it may be a decimal comma.
const PLAIN_NUMBER = /^(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d+)?$|^\.\d+$/;
const NUMBER_START = /^[\s\d.(+\-−$€£¥₹]|^(?:rs|inr)/i;
/** Whole numbers longer than this lose digits as JavaScript numbers (account numbers often do). */
const MAX_EXACT_DIGITS = 15;

/**
 * "₹ 18,000.00" → 18000, "(1,200)" → -1200, "-4.5%" → -4.5. Null when the text isn't a number, and for whole
 * parts over 15 digits: those sort exactly as text, whose digit runs compare by value.
 */
export function textNumber(text: string): number | null {
  // Most text can't be a number from its first character: skip the work below.
  if (!NUMBER_START.test(text)) return null;
  let rest = text.replace(/\s/g, '');
  let negative = false;
  if (/^\(.+\)$/.test(rest)) {
    negative = true;
    rest = rest.slice(1, -1);
  }
  if (/^[-+−]/.test(rest)) {
    if (rest[0] !== '+') negative = !negative;
    rest = rest.slice(1);
  }
  rest = rest.replace(/^(?:[$€£¥₹]|rs\.?|inr)/i, '').replace(/%$/, '');
  if (!PLAIN_NUMBER.test(rest)) return null;
  const whole = rest.split('.')[0].replace(/,/g, '').replace(/^0+/, '');
  if (whole.length > MAX_EXACT_DIGITS) return null;
  const number = Number(rest.replace(/,/g, ''));
  return negative ? -number : number;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const TIME = String.raw`(?:[\sT]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*([ap])?\.?m?\.?)?`;
// 14/11/2026, 14-11-26, 14.11.2026 10:30 (day or month first, decided per column).
const NUMERIC_DATE = new RegExp(String.raw`^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})${TIME}$`, 'i');
// 14-Nov-2026, 14 November 26.
const NAMED_DATE = new RegExp(String.raw`^(\d{1,2})[\s-]([a-z]{3,9})\.?[\s,-]+(\d{4}|\d{2})${TIME}$`, 'i');
// Nov 14, 2026; November 14th 2026.
const MONTH_FIRST_DATE = new RegExp(
  String.raw`^([a-z]{3,9})\.?[\s-]+(\d{1,2})(?:st|nd|rd|th)?,?[\s-]+(\d{4}|\d{2})${TIME}$`,
  'i',
);
// 2026-11-14, 2026/11/14 10:30:00.
const ISO_DATE = new RegExp(String.raw`^(\d{4})[/-](\d{1,2})[/-](\d{1,2})${TIME}(?:Z|[+-]\d{2}:?\d{2})?$`, 'i');

const fullYear = (year: string) => {
  const value = Number(year);
  return year.length === 4 ? value : value < 50 ? 2000 + value : 1900 + value;
};

const monthNumber = (name: string) => {
  const index = MONTHS.indexOf(name.slice(0, 3).toLowerCase());
  return index < 0 ? null : index + 1;
};

/** Epoch ms of a date and optional time, or null when it isn't a real calendar date. */
function dateValue(year: number, month: number, day: number, time: (string | undefined)[] = []): number | null {
  if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return null;
  const [hours = '0', minutes = '0', seconds = '0', half] = time;
  let hour = Number(hours);
  if (half) hour = (hour % 12) + (half.toLowerCase() === 'p' ? 12 : 0);
  if (hour > 23 || Number(minutes) > 59 || Number(seconds) > 59) return null;
  return Date.UTC(year, month - 1, day, hour, Number(minutes), Number(seconds));
}

/** Dates whose order doesn't depend on the column: named months and year first. */
function namedDate(text: string): number | null {
  let match = NAMED_DATE.exec(text);
  if (match) {
    const month = monthNumber(match[2]);
    return month && dateValue(fullYear(match[3]), month, Number(match[1]), match.slice(4));
  }
  match = MONTH_FIRST_DATE.exec(text);
  if (match) {
    const month = monthNumber(match[1]);
    return month && dateValue(fullYear(match[3]), month, Number(match[2]), match.slice(4));
  }
  match = ISO_DATE.exec(text);
  if (match) return dateValue(Number(match[1]), Number(match[2]), Number(match[3]), match.slice(4));
  return null;
}

// Characters 0x20-0x7e that sort keys spell differently: everything but digits and capitals.
let keyChars: Map<string, string> | null = null;

/**
 * For each printable ASCII character, the character that stands for it in a sort key, in the collator's own
 * order (punctuation, then digits, then letters, case ignored), so the fast path sorts exactly as the
 * collator does. "0" stands for the start of a run of digits.
 */
function keyCharacters(): Map<string, string> {
  if (keyChars) return keyChars;
  const characters: string[] = [];
  for (let code = 0x20; code <= 0x7e; code += 1) {
    const character = String.fromCharCode(code);
    if (!/[1-9A-Z]/.test(character)) characters.push(character);
  }
  characters.sort(collator.compare);
  keyChars = new Map();
  let rank = 0;
  characters.forEach((character, index) => {
    if (index > 0 && collator.compare(characters[index - 1], character) !== 0) rank += 1;
    keyChars!.set(character, String.fromCharCode(0x100 + rank));
  });
  for (let code = 0x41; code <= 0x5a; code += 1) {
    keyChars.set(String.fromCharCode(code), keyChars.get(String.fromCharCode(code + 0x20))!);
  }
  return keyChars;
}

const PRINTABLE_ASCII = /^[\x20-\x7e]*$/;

/**
 * A key whose plain string order is the collator's order for printable ASCII text. A run of digits is written
 * as the run marker, its length and its digits (leading zeros dropped), so runs compare by value: "a2" < "a10".
 */
function asciiKey(text: string, characters: Map<string, string>): string {
  const marker = characters.get('0')!;
  let key = '';
  for (let index = 0; index < text.length;) {
    const character = text[index];
    if (character >= '0' && character <= '9') {
      let end = index;
      while (end < text.length && text[end] >= '0' && text[end] <= '9') end += 1;
      const digits = text.slice(index, end).replace(/^0+(?=\d)/, '');
      key += marker + String.fromCharCode(0x30 + digits.length) + digits;
      index = end;
    } else {
      key += characters.get(character);
      index += 1;
    }
  }
  return key;
}

/**
 * Each distinct text's rank; texts that compare equal ("a", "A") share one. Plain ASCII columns, the usual
 * case for references, names and codes, compare by key, several times faster than the collator and in the
 * same order; other text needs the collator, for accents and other scripts.
 */
function rankTexts(texts: readonly string[]): Uint32Array {
  const ranks = new Uint32Array(texts.length);
  const ids = texts.map((_, id) => id);
  let same: (a: number, b: number) => boolean;
  if (texts.every((text) => PRINTABLE_ASCII.test(text))) {
    const characters = keyCharacters();
    const keys = texts.map((text) => asciiKey(text, characters));
    ids.sort((a, b) => (keys[a] < keys[b] ? -1 : keys[a] > keys[b] ? 1 : 0));
    same = (a, b) => keys[a] === keys[b];
  } else {
    ids.sort((a, b) => collator.compare(texts[a], texts[b]));
    same = (a, b) => collator.compare(texts[a], texts[b]) === 0;
  }
  for (let position = 1; position < ids.length; position += 1) {
    ranks[ids[position]] = ranks[ids[position - 1]] + (same(ids[position - 1], ids[position]) ? 0 : 1);
  }
  return ranks;
}

/** The first index in sorted `values` holding `value`: equal values share it, so it ranks them. */
function lowerBound(values: Float64Array, value: number): number {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (values[middle] < value) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * The body rows (every row under the pinned first row) ordered by one column, as file row indexes:
 * `order[i]` is the file row shown at display row `i + 1`.
 *
 * Numbers sort by value and before text, dates by date, text in natural order ("A2" before "A10") with case
 * ignored. Blank cells stay at the bottom in both directions, and equal cells keep the file's order.
 * Dates like 04/11/2026 are read day first unless the column only makes sense month first. The file's own
 * number and date values (`keys`) win over the formatted text.
 *
 * Built for long columns: each distinct text is parsed and ranked once, then every cell becomes one number,
 * `rank × 2^k + row`, and a typed array sorts those natively. 100,000 rows take about 0.1 s and 500,000 rows
 * of all-different text under a second; long columns run in the sort worker.
 */
export function sortColumnOrder(column: SortColumn, direction: SortDirection): Uint32Array {
  const count = column.starts.length;
  // Per cell: the file's own number, or the id of its distinct text (-1 for a number, -2 for a blank).
  const fileValues = new Float64Array(count);
  const textIds = new Int32Array(count);
  const distinct = new Map<string, number>();
  const texts: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const text = column.text.slice(column.starts[index], column.ends[index]).trim();
    if (!text) {
      textIds[index] = -2;
    } else if (!Number.isNaN(column.keys[index])) {
      textIds[index] = -1;
      fileValues[index] = column.keys[index];
    } else {
      let id = distinct.get(text);
      if (id === undefined) {
        id = texts.length;
        distinct.set(text, id);
        texts.push(text);
      }
      textIds[index] = id;
    }
  }

  // What each distinct text is: a number or date (its value), or text (NaN, ranked below).
  const textValues = new Float64Array(texts.length).fill(NaN);
  const numericDates: { id: number; first: number; second: number; year: number; time: string[] }[] = [];
  for (let id = 0; id < texts.length; id += 1) {
    const value = textNumber(texts[id]) ?? namedDate(texts[id]);
    if (value !== null) {
      textValues[id] = value;
      continue;
    }
    const date = NUMERIC_DATE.exec(texts[id]);
    if (date) {
      numericDates.push({
        id,
        first: Number(date[1]),
        second: Number(date[2]),
        year: fullYear(date[3]),
        time: date.slice(4),
      });
    }
  }
  // 04/11/2026 is day first, unless only month first makes sense of the column.
  const monthFirst = numericDates.some((date) => date.second > 12) && !numericDates.some((date) => date.first > 12);
  for (const { id, first, second, year, time } of numericDates) {
    const value = monthFirst ? dateValue(year, first, second, time) : dateValue(year, second, first, time);
    if (value !== null) textValues[id] = value;
  }

  // Ranks: numbers first, by value; then text. Blanks go after everything, in both directions.
  const textOnly = texts.filter((_, id) => Number.isNaN(textValues[id]));
  const textRanks = rankTexts(textOnly);
  const textRankOf = new Uint32Array(texts.length);
  for (let id = 0, next = 0; id < texts.length; id += 1) {
    if (Number.isNaN(textValues[id])) textRankOf[id] = textRanks[next++];
  }
  const numberOf = (index: number) => (textIds[index] === -1 ? fileValues[index] : textValues[textIds[index]]);
  const numbers: number[] = [];
  for (let index = 0; index < count; index += 1) {
    if (textIds[index] === -1 || (textIds[index] >= 0 && !Number.isNaN(textValues[textIds[index]]))) {
      numbers.push(numberOf(index));
    }
  }
  const sortedNumbers = Float64Array.from(numbers).sort();
  const textBase = sortedNumbers.length;
  const lastRank = textBase + texts.length;

  const scale = 2 ** Math.ceil(Math.log2(count + 1));
  const ascending = direction === 'ascending';
  const keys = new Float64Array(count);
  for (let index = 0; index < count; index += 1) {
    const id = textIds[index];
    let rank: number;
    if (id === -2) rank = lastRank + 1;
    else {
      const number = id === -1 ? fileValues[index] : textValues[id];
      rank = Number.isNaN(number) ? textBase + textRankOf[id] : lowerBound(sortedNumbers, number);
      if (!ascending) rank = lastRank - rank;
    }
    keys[index] = rank * scale + index;
  }
  keys.sort();
  const order = new Uint32Array(count);
  for (let position = 0; position < count; position += 1) order[position] = (keys[position] % scale) + 1;
  return order;
}
