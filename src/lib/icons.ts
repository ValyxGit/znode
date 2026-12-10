import {
  AlertCircleIcon,
  CalculatorIcon,
  CalendarIcon,
  CheckCircleIcon,
  FileIcon,
  LockKeyIcon,
  MailIcon,
  SearchIcon,
  TaskIcon,
  UploadIcon,
  WorkflowCircleIcon,
} from '@/icons';

/** Icons a card can name in JSON. Add the SVG to src/icons/svg/ and run `npm run icons` first. */
export const cardIcons = {
  alert: AlertCircleIcon,
  calculator: CalculatorIcon,
  calendar: CalendarIcon,
  check: CheckCircleIcon,
  file: FileIcon,
  lock: LockKeyIcon,
  mail: MailIcon,
  search: SearchIcon,
  task: TaskIcon,
  upload: UploadIcon,
  workflow: WorkflowCircleIcon,
} as const;

export type CardIconName = keyof typeof cardIcons;
export const cardIconNames = Object.keys(cardIcons) as CardIconName[];
