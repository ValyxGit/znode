export type LocalDate = `${number}-${number}-${number}`;
export type UtcInstant = string;
export type IanaTimeZone = string;

export type AuditDateOperator =
  | "date_is"
  | "date_between"
  | "date_after"
  | "date_before"
  | "date_on_or_after"
  | "date_on_or_before";

export type AuditDatePreset = "today" | "this_week" | "this_month" | "last_7_days" | "last_30_days";

export interface UtcRange {
  gte?: UtcInstant;
  lt?: UtcInstant;
}

export interface AuditTimestampFields {
  /** Prototype-only projection of the backend record's immutable `created_at`. */
  __createdAt: UtcInstant;
  /** Prototype-only projection of the backend record's latest `updated_at`. */
  __updatedAt: UtcInstant;
}
