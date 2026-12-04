export type CustomFieldObject =
  | 'product'
  | 'customer'
  | 'contact'
  | 'invoice'
  | 'invoice_line_item'
  | 'credit_note'
  | 'debit_note'
  | 'debit_note_line_item'
  | 'fee'
  | 'contract'
  | 'billing_report'
  | 'receipt'
  | 'ticket'
  | 'internal_stakeholder'
  | 'workflow';

export type CustomFieldType =
  | 'single_line_text' // 255 chars
  | 'multi_line_text' // 5000 chars
  | 'number'
  | 'boolean'
  | 'single_select' // radio / dropdown, one value
  | 'multi_select' // checkbox / dropdown, multiple values
  | 'date'
  | 'datetime'
  | 'file';

export type NumberFormat = 'general' | 'currency' | 'percentage';

// ── Per-type validation primitives ──────────────────────────────────────────

/** Text fields (single_line_text / multi_line_text) */
export type AllowedCharacters = 'all' | 'no_symbols';
export type AllowedSpaces = 'all' | 'no_leading_trailing' | 'none';
export type CaseSensitivity = 'none' | 'uppercase' | 'lowercase' | 'title_case';

/** Date / Date & Time fields */
export type DateDisplay = 'date_only' | 'with_relative_time';
export type AllowedDates = 'any' | 'future_only' | 'past_only' | 'range';

export interface TextValidation {
  allowedCharacters?: AllowedCharacters;
  allowedSpaces?: AllowedSpaces;
  caseSensitivity?: CaseSensitivity;
}

export interface NumberValidation {
  requireUnique?: boolean;
  minValue?: number;
  maxValue?: number;
  maxDecimalPlaces?: number;
}

export interface DateValidation {
  display?: DateDisplay;
  allowedDates?: AllowedDates;
  /** ISO date strings, used when allowedDates === "range" */
  rangeStart?: string;
  rangeEnd?: string;
}

/** File fields */
export interface FileValidation {
  /** Allowed file type categories. Omitted or empty = all types allowed. */
  allowedTypes?: string[];
}

export interface CustomField {
  id: string;
  object: CustomFieldObject;
  displayName: string;
  technicalName: string;
  description?: string;
  type: CustomFieldType;
  options: string[]; // for single_select / multi_select
  numberFormat?: NumberFormat; // for number
  defaultValue?: string;
  validationRegex?: string; // legacy: applied to text fields on save; empty = no validation
  /** Per-type validation rules (only the rules matching the field's type are honoured) */
  textValidation?: TextValidation;
  numberValidation?: NumberValidation;
  dateValidation?: DateValidation;
  fileValidation?: FileValidation;
  required: boolean;
  showInUI: boolean;
  isFilterable: boolean;
  isSortable: boolean;
  order: number;
  status: 'active' | 'deprecated';
  lastModifiedBy?: string;
  lastModifiedAt?: string; // ISO 8601
}

/**
 * A custom-field value across all field types: text/number/date → string,
 * boolean → boolean, multi_select → string[], empty → null.
 */
export type FieldValue = string | number | boolean | string[] | null;
