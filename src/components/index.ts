/**
 * Public components. Each is built with `defineComponent`, so it carries `propsSchema`, `valueSchema`
 * and `meta` as statics. Bases (`ButtonBase`, …) and layout parts (ChoiceOptionsList, Popover, Command)
 * are for composition inside znode and are not exported. The host needs two parts, so they are: ChatCardSurface and
 * SidePanel, with the SidePanelContainer that says where panels go.
 */

// Atoms
export { ActivityDetails, type ActivityDetailsProps } from './atoms/ActivityDetails';
export { BulletList, type BulletListProps } from './atoms/BulletList';
export { Button, type ButtonProps } from './atoms/Button';
export { CardIcon, type CardIconProps } from './atoms/CardIcon';
export { ChatCardSurface, type ChatCardSurfaceProps } from './atoms/ChatCardSurface';
export { Checkbox, type CheckboxProps } from './atoms/Checkbox';
export { DateField, type DateFieldProps } from './atoms/DateField';
export { EmailMessage, type EmailMessageProps } from './atoms/EmailMessage';
export { FileDropTarget, type FileDropTargetProps, type FileItem } from './atoms/FileDropTarget';
export { FileTile, type FileTileProps } from './atoms/FileTile';
export { Input, type InputProps } from './atoms/Input';
export { Kbd, type KbdProps } from './atoms/Kbd';
export { Label, type LabelProps } from './atoms/Label';
export { PillTabs, type PillTabsProps } from './atoms/PillTabs';
export { RadioGroup, type RadioGroupProps } from './atoms/RadioGroup';
export { Select, type SelectProps } from './atoms/Select';
export { Separator, type SeparatorProps } from './atoms/Separator';
export { SidePanel, SidePanelContainer, type SidePanelProps } from './atoms/SidePanel';
export { Skeleton, type SkeletonProps } from './atoms/Skeleton';
export { StatusBadge, type StatusBadgeProps, type StatusTone } from './atoms/StatusBadge';
export { StepList, type Step, type StepListProps } from './atoms/StepList';
export { SummaryMetrics, type Metric, type SummaryMetricsProps } from './atoms/SummaryMetrics';
export { Textarea, type TextareaProps } from './atoms/Textarea';

// Molecules
export { ChatCardHeader, type ChatCardHeaderProps } from './molecules/ChatCardHeader';
export { CheckboxList, type CheckboxListProps } from './molecules/CheckboxList';
export { Combobox, type ComboboxProps } from './molecules/Combobox';
export { DateRangeFields, type DateRangeFieldsProps, type DateRangeFieldsValue } from './molecules/DateRangeFields';
export { FileUpload, type FileUploadItem, type FileUploadProps } from './molecules/FileUpload';
export { FilterMenu, type FilterMenuProps } from './molecules/FilterMenu';
export { RecipientInput, type RecipientInputProps, type RecipientInputValue } from './molecules/RecipientInput';
export { RichTextEditor, type RichTextEditorProps, type Variable } from './molecules/RichTextEditor';
export { SelectCombobox, type SelectComboboxProps } from './molecules/SelectCombobox';
export { Spreadsheet, type Sheet, type SpreadsheetProps, type SpreadsheetValue } from './molecules/Spreadsheet';
export { SummaryCards, type SummaryCard, type SummaryCardsProps } from './molecules/SummaryCards';
export { BalanceBreakdown, type BalanceBreakdownProps, type BalanceLine } from './molecules/BalanceBreakdown';
export {
  MatchingRules,
  type MatchingRule,
  type MatchingRulesProps,
  type MatchingRulesValue,
} from './molecules/MatchingRules';
export { ListEditor, type ListEditorProps, type ListEditorValue } from './molecules/ListEditor';
export { VerificationCode, type VerificationCodeProps } from './molecules/VerificationCode';

// Organisms
export { ConnectionForm, type ConnectionFormProps, type ConnectionFormValue } from './organisms/ConnectionForm';
export { DataTable, type DataTableProps } from './organisms/DataTable';
export type { DataTableColumn, DataTableRow } from './molecules/DataTableBase';
export { DateRange, type DateRangeProps, type DateRangeValue } from './organisms/DateRange';
export { EmailDraft, type EmailDraftProps, type EmailDraftValue } from './organisms/EmailDraft';
export { EvidencePanel, type EvidencePanelProps } from './organisms/EvidencePanel';
export { FileAttachment, type FileAttachmentProps } from './organisms/FileAttachment';
export { MultiSelect, type MultiSelectProps, type MultiSelectValue } from './organisms/MultiSelect';
export { RecipientReview, type Recipient, type RecipientReviewProps } from './organisms/RecipientReview';
export {
  ReconciliationSummary,
  type LedgerBalance,
  type ReconciliationSummaryProps,
} from './organisms/ReconciliationSummary';
export { ResultsTable, type ResultsTableProps, type ResultsTableValue } from './organisms/ResultsTable';
export { SingleSelect, type SingleSelectProps } from './organisms/SingleSelect';
