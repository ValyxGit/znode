import type {
  AuditDateOperator,
  AuditDatePreset,
  IanaTimeZone,
  LocalDate,
  UtcInstant,
  UtcRange,
} from "../types/dateTime";

export const DEFAULT_TIME_ZONE = "Asia/Kolkata";
export const YAVI_TIME_ZONE = "Asia/Dubai";

export const AUDIT_DATE_PRESETS: ReadonlyArray<{
  value: AuditDatePreset;
  label: string;
}> = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week (Sun-Sat)" },
  { value: "this_month", label: "This Month" },
  { value: "last_7_days", label: "Last 7 days" },
  { value: "last_30_days", label: "Last 30 days" },
];

export const TIME_ZONE_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "Asia/Kolkata", label: "India Standard Time - Kolkata" },
  { value: "Asia/Dubai", label: "Gulf Standard Time - Dubai" },
  { value: "UTC", label: "Coordinated Universal Time" },
  { value: "Asia/Singapore", label: "Singapore Time" },
  { value: "Asia/Tokyo", label: "Japan Standard Time - Tokyo" },
  { value: "Europe/London", label: "United Kingdom - London" },
  { value: "Europe/Berlin", label: "Central European Time - Berlin" },
  { value: "America/New_York", label: "Eastern Time - New York" },
  { value: "America/Chicago", label: "Central Time - Chicago" },
  { value: "America/Denver", label: "Mountain Time - Denver" },
  { value: "America/Los_Angeles", label: "Pacific Time - Los Angeles" },
  { value: "Australia/Sydney", label: "Australia Eastern Time - Sydney" },
];

const localDateFormatters = new Map<string, Intl.DateTimeFormat>();
const localDateTimeFormatters = new Map<string, Intl.DateTimeFormat>();

function getLocalDateFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = localDateFormatters.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  localDateFormatters.set(timeZone, formatter);
  return formatter;
}

function getLocalDateTimeFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = localDateTimeFormatters.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  localDateTimeFormatters.set(timeZone, formatter);
  return formatter;
}

function partsRecord(formatter: Intl.DateTimeFormat, date: Date): Record<string, number> {
  return Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(0);
    return true;
  } catch {
    return false;
  }
}

export function isLocalDate(value: unknown): value is LocalDate {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const test = new Date(Date.UTC(year!, month! - 1, day));
  return (
    test.getUTCFullYear() === year && test.getUTCMonth() === month! - 1 && test.getUTCDate() === day
  );
}

export function isAuditDatePreset(value: unknown): value is AuditDatePreset {
  return AUDIT_DATE_PRESETS.some((preset) => preset.value === value);
}

function formatLocalDateParts(year: number, month: number, day: number): LocalDate {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` as LocalDate;
}

export function addLocalDays(date: LocalDate, days: number): LocalDate {
  const [year, month, day] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(year!, month! - 1, day! + days));
  return formatLocalDateParts(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth() + 1,
    shifted.getUTCDate(),
  );
}

export function localDateAt(instant: Date, timeZone: IanaTimeZone): LocalDate {
  if (!isValidTimeZone(timeZone)) throw new RangeError(`Invalid time zone: ${timeZone}`);
  const parts = partsRecord(getLocalDateFormatter(timeZone), instant);
  return formatLocalDateParts(parts.year!, parts.month!, parts.day!);
}

function localDateOrdinal(epochMs: number, timeZone: IanaTimeZone): number {
  const parts = partsRecord(getLocalDateFormatter(timeZone), new Date(epochMs));
  return parts.year! * 10_000 + parts.month! * 100 + parts.day!;
}

/**
 * Return the first UTC instant belonging to a local calendar date. The binary
 * search compares calendar dates rather than assuming a fixed offset or a
 * 24-hour day, so DST and historical offset changes stay correct.
 */
export function startOfZonedDay(date: LocalDate, timeZone: IanaTimeZone): UtcInstant {
  if (!isLocalDate(date)) throw new RangeError(`Invalid local date: ${date}`);
  if (!isValidTimeZone(timeZone)) throw new RangeError(`Invalid time zone: ${timeZone}`);

  const [year, month, day] = date.split("-").map(Number);
  const nominalUtc = Date.UTC(year!, month! - 1, day!);
  const target = year! * 10_000 + month! * 100 + day!;
  let low = nominalUtc - 36 * 60 * 60 * 1000;
  let high = nominalUtc + 36 * 60 * 60 * 1000;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (localDateOrdinal(mid, timeZone) < target) low = mid + 1;
    else high = mid;
  }

  if (localDateOrdinal(low, timeZone) !== target) {
    throw new RangeError(`Local date ${date} does not exist in ${timeZone}`);
  }
  return new Date(low).toISOString();
}

export function resolveAuditDatePreset(
  preset: AuditDatePreset,
  timeZone: IanaTimeZone,
  now: Date = new Date(),
): { from: LocalDate; toExclusive: LocalDate } {
  const today = localDateAt(now, timeZone);
  const [year, month, day] = today.split("-").map(Number);

  if (preset === "today") return { from: today, toExclusive: addLocalDays(today, 1) };
  if (preset === "last_7_days") {
    return { from: addLocalDays(today, -6), toExclusive: addLocalDays(today, 1) };
  }
  if (preset === "last_30_days") {
    return { from: addLocalDays(today, -29), toExclusive: addLocalDays(today, 1) };
  }
  if (preset === "this_week") {
    const weekday = new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay();
    const from = addLocalDays(today, -weekday);
    return { from, toExclusive: addLocalDays(from, 7) };
  }

  const from = formatLocalDateParts(year!, month!, 1);
  const nextMonth = new Date(Date.UTC(year!, month!, 1));
  return {
    from,
    toExclusive: formatLocalDateParts(
      nextMonth.getUTCFullYear(),
      nextMonth.getUTCMonth() + 1,
      nextMonth.getUTCDate(),
    ),
  };
}

export function compileAuditDateRange(
  operator: AuditDateOperator,
  values: unknown[],
  timeZone: IanaTimeZone,
  now: Date = new Date(),
): UtcRange | null {
  const first = values[0];
  const second = values[1];

  if (operator === "date_is" && isAuditDatePreset(first)) {
    const range = resolveAuditDatePreset(first, timeZone, now);
    return {
      gte: startOfZonedDay(range.from, timeZone),
      lt: startOfZonedDay(range.toExclusive, timeZone),
    };
  }
  if (!isLocalDate(first)) return null;

  if (operator === "date_is") {
    return {
      gte: startOfZonedDay(first, timeZone),
      lt: startOfZonedDay(addLocalDays(first, 1), timeZone),
    };
  }
  if (operator === "date_between") {
    if (!isLocalDate(second) || second < first) return null;
    return {
      gte: startOfZonedDay(first, timeZone),
      lt: startOfZonedDay(addLocalDays(second, 1), timeZone),
    };
  }
  if (operator === "date_after") {
    return { gte: startOfZonedDay(addLocalDays(first, 1), timeZone) };
  }
  if (operator === "date_before") return { lt: startOfZonedDay(first, timeZone) };
  if (operator === "date_on_or_after") return { gte: startOfZonedDay(first, timeZone) };
  return { lt: startOfZonedDay(addLocalDays(first, 1), timeZone) };
}

export function isUtcInstantInRange(value: unknown, range: UtcRange): boolean {
  if (typeof value !== "string" || !/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return false;
  const epoch = Date.parse(value);
  if (!Number.isFinite(epoch)) return false;
  if (range.gte !== undefined && epoch < Date.parse(range.gte)) return false;
  if (range.lt !== undefined && epoch >= Date.parse(range.lt)) return false;
  return true;
}

function timeZoneOffsetMinutes(timeZone: string, at: Date): number {
  const parts = partsRecord(getLocalDateTimeFormatter(timeZone), at);
  const representedAsUtc = Date.UTC(
    parts.year!,
    parts.month! - 1,
    parts.day!,
    parts.hour!,
    parts.minute!,
    parts.second!,
  );
  return Math.round((representedAsUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000);
}

export function formatTimeZoneLabel(timeZone: string, at: Date = new Date()): string {
  const configured = TIME_ZONE_OPTIONS.find((option) => option.value === timeZone)?.label;
  const offset = timeZoneOffsetMinutes(timeZone, at);
  const sign = offset >= 0 ? "+" : "-";
  const absolute = Math.abs(offset);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const minutes = String(absolute % 60).padStart(2, "0");
  return `${configured ?? timeZone.replace(/_/g, " ")} (UTC${sign}${hours}:${minutes})`;
}

/** Normalize an external-API timestamp to UTC. Missing designators are
 * interpreted in the API-key user's timezone for backward compatibility. */
export function normalizeExternalApiTimestamp(
  value: string,
  userTimeZone: IanaTimeZone,
): UtcInstant {
  if (/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    const epoch = Date.parse(value);
    if (!Number.isFinite(epoch)) throw new RangeError("Invalid ISO 8601 timestamp");
    return new Date(epoch).toISOString();
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(
    value,
  );
  if (!match || !isValidTimeZone(userTimeZone)) {
    throw new RangeError("Invalid local ISO 8601 timestamp");
  }
  const [, yearText, monthText, dayText, hourText, minuteText, secondText = "0", msText = "0"] =
    match;
  const date = `${yearText}-${monthText}-${dayText}`;
  if (!isLocalDate(date)) throw new RangeError("Invalid local ISO 8601 timestamp");

  const desired = {
    year: Number(yearText),
    month: Number(monthText),
    day: Number(dayText),
    hour: Number(hourText),
    minute: Number(minuteText),
    second: Number(secondText),
  };
  if (desired.hour > 23 || desired.minute > 59 || desired.second > 59) {
    throw new RangeError("Invalid local ISO 8601 timestamp");
  }
  const wallUtc = Date.UTC(
    desired.year,
    desired.month - 1,
    desired.day,
    desired.hour,
    desired.minute,
    desired.second,
  );
  const offsets = new Set<number>();
  for (let hours = -36; hours <= 36; hours += 6) {
    offsets.add(timeZoneOffsetMinutes(userTimeZone, new Date(wallUtc + hours * 3_600_000)));
  }

  const matches = [...offsets]
    .map((offset) => wallUtc - offset * 60_000)
    .filter((epoch) => {
      const parts = partsRecord(getLocalDateTimeFormatter(userTimeZone), new Date(epoch));
      return Object.entries(desired).every(([key, expected]) => parts[key] === expected);
    });
  const unique = [...new Set(matches)];
  if (unique.length !== 1) {
    throw new RangeError(
      unique.length === 0
        ? "Local timestamp does not exist in this timezone"
        : "Local timestamp is ambiguous in this timezone",
    );
  }
  const milliseconds = Number(msText.padEnd(3, "0"));
  return new Date(unique[0]! + milliseconds).toISOString();
}
