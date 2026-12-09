import {
  AlertCircleIcon,
  Calculator01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  File01Icon,
  LockKeyIcon,
  Mail01Icon,
  Search01Icon,
  Task01Icon,
  Upload01Icon,
  WorkflowCircle01Icon,
} from '@hugeicons-pro/core-stroke-standard';

/** Icons a card can name in JSON. Add a Pro icon here, then run `npm run hugeicons-shim:sync`. */
export const cardIcons = {
  alert: AlertCircleIcon,
  calculator: Calculator01Icon,
  calendar: Calendar03Icon,
  check: CheckmarkCircle02Icon,
  file: File01Icon,
  lock: LockKeyIcon,
  mail: Mail01Icon,
  search: Search01Icon,
  task: Task01Icon,
  upload: Upload01Icon,
  workflow: WorkflowCircle01Icon,
} as const;

export type CardIconName = keyof typeof cardIcons;
export const cardIconNames = Object.keys(cardIcons) as CardIconName[];
