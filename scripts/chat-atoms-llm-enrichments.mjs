/** Narrative copy merged into chat-atoms-metadata.json (llmProvides props) and chat-llm-metadata.json. */

/** Atoms-only session shape (`turn.blocks`). Prefer InteractionCardSpec in chat-llm-metadata.json. */
export const llmAtomsFallbackProtocol = {
  sessionType: 'agent.session',
  userEventType: 'agent.userEvent',
  blockShape: {
    blockId: 'Stable id for this block; reference it in agent.userEvent.',
    componentName: 'Must match atoms[].componentName exactly.',
    props: "Only keys listed under that atom's props object.",
    awaitUser: 'Set true when you must receive agent.userEvent before continuing.',
    outputEvents:
      "Optional React callback prop names to journal (e.g. onChange, onClick) — must match the atom component API.",
  },
  rules: [
    'Every key in block.props must be declared on that atom. Do not send callbacks, refs, or undeclared keys.',
    "Host attaches interaction handlers; you learn what happened via agent.userEvent and each atom's userEvents payload.",
    'Compose flows from multiple blocks in turn.blocks (tabs + inputs + checkboxes + submit button).',
    'For product in-thread questions, use ChatInteractionCard + blocks[] instead of atom soup.',
  ],
};

export const llmMasterCardRules = [
  'Read patterns and decisionOrder first; emit atoms, molecules, or organisms by component name with serializable props.',
  'singleSelectList → ChoiceList, ChoiceOptionsList, or DateRangePicker. multiSelectScope → TabbedMultiSelect or ScopedSearchCheckboxList.',
  'Emit InteractionCardSpec on turn.interactionCard; host owns transcript, layout, and workspace chrome.',
  'TabbedMultiSelect in master card: submitVariant = masterCard; journal onDirtyChange, onAnswer, onOther.',
  'Card title via spec.header only — never nest ChatCardHeader as a block.',
  'Use spec.submit with disabledUntilDirty when the user must edit before sending.',
  'Host-owned state (upload, draft, portal): only emit block ids and LLM-serializable props; see chat-blocks-metadata.json.',
];

/**
 * @type {Record<string, { description?: string, whenToUse?: string, props?: Record<string, string>, userEvents?: Record<string, string> }>}
 */
export const enrichments = {
  Button: {
    description: 'Primary click control for confirm actions, choice rows, and light chrome in the chat thread.',
    whenToUse:
      'Use for explicit user commitments: Submit, Continue, Confirm. Use variant primary for the main CTA of the turn; ghost/secondary for alternate actions; destructive only for irreversible actions. Set type submit when this button finalizes input collected in sibling blocks in the same turn.',
    props: {
      children:
        'Visible button label. Use short verb-led copy (Submit, Continue, View report). Required on every Button block.',
      variant:
        'Visual emphasis. primary = main action; secondary/ghost = secondary; destructive = delete/discard; link = low-emphasis inline action.',
      size: 'default for standard in-thread buttons; sm in dense toolbars; icon* sizes for square icon-only controls (pair with minimal label only when documented).',
      type: 'submit when activating this button should complete the current question turn; button for non-terminal actions.',
      loading: 'True while async work runs after click; shows spinner on the button.',
      success: 'Brief success state after a completed action.',
      disabled: 'True when the user must not proceed; explain why in assistant message text above the block.',
    },
    userEvents: {
      click:
        'User activated the button. Payload is empty; pair with other blocks for semantic answers or use as pure confirmation.',
    },
  },
  MultiSelectList: {
    description: 'Checkbox list primitive for flat multiSelectList (many-of-many without scope tabs).',
    whenToUse:
      'Atoms-only when no block fits; for in-thread customer scope use TabbedMultiSelect. Pair with ScrollArea for long lists.',
    props: {
      options: 'Rows as { id, label } (label may be rich text in host UI).',
      selectedIds: 'Subset of options[].id currently selected.',
      'aria-label': 'Fieldset name for the list.',
    },
    userEvents: {
      onSelectedChange: 'Selection changed. payload.selectedIds is string[].',
    },
  },
  ScopedSearchCheckboxList: {
    description: 'Search + checkbox list (low-level; TabbedMultiSelect composes this internally).',
    whenToUse: 'Do not emit in product card JSON — use TabbedMultiSelect. Listed for host/docs parity only.',
    props: {
      searchValue: 'Current search string.',
      options: 'Filtered-visible checkbox rows.',
      selectedIds: 'Selected ids.',
    },
    userEvents: {
      onSelectedChange: 'payload.selectedIds updated.',
      onSearchChange: 'Search query updated.',
    },
  },
  Checkbox: {
    description: 'Boolean control for selecting one row in a list (e.g. customers) inside the thread.',
    whenToUse:
      'Emit one Checkbox block per selectable row, or a small set. For many rows, group inside a ScrollArea block in the host. Do not use for single enum pick — use RadioGroup or SelectCombobox.',
    props: {
      checked:
        'Whether the row is selected (boolean). Host may use indeterminate for partial group selection; prefer true/false in agent.session.',
      defaultChecked:
        'Initial selection when you do not need to update checked from a prior userEvent in the same turn.',
      disabled: 'Row cannot be toggled.',
      'aria-label': 'Required accessible name when there is no visible text label; use the customer or entity name.',
    },
    userEvents: {
      checkedChange: 'User toggled the box. payload.checked is the new boolean state.',
    },
  },
  Combobox: {
    description: 'Searchable multi-select with removable chips (form-side pattern).',
    whenToUse:
      'Multiple values with search, typically filters or segment pickers outside TabbedMultiSelect. For in-thread scope use TabbedMultiSelect inside ChatInteractionCard.',
    props: {
      options: 'All choices as { value, label } (optional disabled). value must be stable ids.',
      value: 'Array of selected option value strings; subset of options[].value.',
      placeholder: 'Label on the closed trigger when nothing focused.',
      searchPlaceholder: 'Placeholder inside the search field when open.',
      emptyText: 'Copy when filter matches no options.',
      className: 'Optional layout width (host styling); omit unless layout constraints are known.',
    },
    userEvents: {
      change: 'Selection changed. payload.value is the full string[] of selected values.',
    },
  },
  SelectCombobox: {
    description: 'Searchable single-select dropdown.',
    whenToUse:
      'One of many options with type-to-filter (e.g. pick one segment). For short fixed lists without search use Select.',
    props: {
      options: 'Choices as { value, label }.',
      value: 'Selected option value; must match one of options[].value.',
      placeholder: 'Trigger label when value empty or unset.',
      searchPlaceholder: 'Search field hint when list is open.',
      disabled: 'User cannot open or change selection.',
      autoFocus: 'Open/focus list on mount — use sparingly for single-field turns.',
      ariaLabel: 'Accessible name for the trigger when label is not visible.',
    },
    userEvents: {
      change: 'User picked a new option. payload.value is the selected string.',
    },
  },
  Select: {
    description: 'Single-select for short lists without search (native Radix select pattern).',
    whenToUse: 'Small enums (e.g. period preset: MTD, QTD). For searchable lists use SelectCombobox.',
    props: {
      value: 'Controlled selected value string.',
      defaultValue: 'Initial value if not controlling value across events.',
      disabled: 'Prevent opening the list.',
      items:
        'Array of { value, label } rendered as select items. Required to define choices (use instead of React children).',
    },
    userEvents: {
      valueChange: 'User chose an item. payload.value is the new selection.',
    },
  },
  RadioGroup: {
    description: 'Vertical single-choice list (mutually exclusive options).',
    whenToUse: 'Branching questions with 2–5 clear alternatives (e.g. upload vs portal).',
    props: {
      label: 'Question title / fieldset legend shown above options.',
      description: 'Optional helper text under the label.',
      value: 'Currently selected option value; must match one of options[].value.',
      options: 'List of { value, label, optional disabled }.',
      name: 'Optional group name for accessibility when multiple radio groups appear in one turn.',
    },
    userEvents: {
      change: 'User selected an option. payload.value is the chosen option value.',
    },
  },
  Input: {
    description: 'Single-line text field styled for Finova chat forms.',
    whenToUse: 'Search, rename, email, or short free-text answers. Use type search for customer lookup rows.',
    props: {
      type: 'HTML input type: text, search, email, etc. Use search for filter bars.',
      value: 'Controlled current text.',
      defaultValue: 'Initial text if not driving value from userEvents.',
      placeholder: 'Hint when empty.',
      disabled: 'Non-editable field.',
      'aria-label': 'Accessible name when no visible Label block is paired.',
    },
    userEvents: {
      change: 'Text changed. payload.value is the full string.',
    },
  },
  Textarea: {
    description: 'Multi-line text for longer answers, email drafts, or Other fields in blocks.',
    whenToUse: 'Email body, notes, or any answer longer than one line.',
    props: {
      value: 'Controlled body text.',
      placeholder: 'Hint when empty.',
      rows: 'Approximate visible line count (number).',
      disabled: 'Read-only.',
    },
    userEvents: {
      change: 'Content changed. payload.value is the full string.',
    },
  },
  Label: {
    description: 'Accessible label paired with another control in the same turn.',
    whenToUse: 'Place before Input, DateField, or Combobox blocks; set htmlFor to match control id when id is set.',
    props: {
      children: 'Visible label text.',
      htmlFor: 'Id of the associated control in the same turn.',
    },
  },
  DateField: {
    description: 'Date or date-time picker with calendar affordance.',
    whenToUse:
      'Use only in atoms-only fallback: pair two DateFields with Labels for custom start/end. For period picking in a card prefer DateRangePicker (dateRange) or ChoiceList (singleSelectList). value must be ISO YYYY-MM-DD (or datetime-local when type is datetime-local).',
    props: {
      value: 'ISO date string for the current selection.',
      type: 'date for day precision; datetime-local when time matters.',
      min: 'Earliest allowed date (ISO string).',
      max: 'Latest allowed date (ISO string).',
      size: 'default or sm for row density in compact questions.',
      disabled: 'Cannot change date.',
      id: 'Element id; pair with Label htmlFor.',
    },
    userEvents: {
      change: 'Date changed. payload.value is the new ISO string.',
    },
  },
  PillTabs: {
    description: 'Segmented tabs switching between sibling views in one question.',
    whenToUse:
      'Customers vs Segments in TabbedMultiSelect. Always set variant to control and compact true. activeTab must equal one of tabs[].id.',
    props: {
      tabs: 'Tab definitions: id (stable key), label (visible text), optional count, badge, disabled.',
      activeTab: 'id of the visible tab; must match a tab in tabs.',
      variant: 'Use control for in-turn forms; nav for page-level chrome (rare in chat blocks).',
      compact: 'Tighter spacing; default true for questions.',
      stretch: 'Equal-width tab buttons across the row.',
    },
    userEvents: {
      change: 'User switched tab. payload.activeTab is the new tab id.',
    },
  },
  Card: {
    description: 'Bordered container for grouping in-thread content.',
    whenToUse:
      'Visual grouping of metrics or summaries; usually only className is set from the LLM — inner structure is composed from other blocks adjacent in the turn.',
    props: {
      className: 'Optional layout/spacing classes.',
    },
  },
  ChatCardSurface: {
    description: 'Agent chat card shell matching Valyx card tokens.',
    whenToUse:
      'Wrap a set of blocks as a guided question or tool result card; set density padded for inner form spacing.',
    props: {
      density: 'default or padded (extra inner padding for forms).',
      as: 'Semantic wrapper: div, section, or article.',
      className: 'Additional styling hooks.',
    },
  },
  ShimmerText: {
    description: 'Loading shimmer on assistant-visible text.',
    whenToUse: 'Placeholder while tool/working state has no final copy yet.',
    props: {
      children: "Text shown with shimmer animation (e.g. 'Analyzing…').",
      className: 'Optional typography classes.',
    },
  },
  Disclosure: {
    description: 'Expandable details/summary section.',
    whenToUse: 'Optional depth (steps, evidence) without leaving the turn.',
    props: {
      summary: 'Always-visible row title (string).',
      defaultOpen: 'Initially expanded if true.',
      open: 'Controlled expanded state when syncing with user interaction.',
    },
    userEvents: {
      toggle: 'User expanded/collapsed. payload.open is the new boolean state.',
    },
  },
  Kbd: {
    description: 'Keyboard shortcut badge for numbered choices.',
    whenToUse: 'Show shortcut hint beside a choice (1, 2, ⌘K).',
    props: {
      children: 'Character(s) displayed in the badge.',
    },
  },
  Separator: {
    description: 'Horizontal or vertical divider between sections.',
    whenToUse: 'Separate option groups or card regions.',
    props: {
      orientation: 'horizontal or vertical.',
      className: 'Margin/spacing via utility classes.',
    },
  },
  ScrollArea: {
    description: 'Scrollable viewport for tall lists.',
    whenToUse:
      'Long checkbox lists; set className height (e.g. max-h) — scrollable content is composed from other blocks by the host.',
    props: {
      className: 'Height/width constraints for the scroll region.',
    },
  },
  Skeleton: {
    description: 'Loading placeholder shape.',
    whenToUse: 'Card or row loading before data arrives.',
    props: {
      className: 'Size and shape via utility classes.',
    },
  },
  ButtonGroup: {
    description: 'Horizontal cluster for related actions.',
    whenToUse:
      'Multiple buttons in header or footer rows; children are host-composed — LLM sets layout className only.',
    props: {
      className: 'Flex/layout on the group wrapper.',
    },
  },
  InputGroup: {
    description: 'Input with prefix/suffix addons.',
    whenToUse: 'Currency, units, or search icon patterns; inner structure host-composed.',
    props: {
      className: 'Wrapper layout classes.',
    },
  },
  Dialog: {
    description: 'Modal overlay for secondary tasks (rename, edit).',
    whenToUse: 'Rare in agent.session; set open true to show. Content structure is host-driven.',
    props: {
      open: 'Whether the dialog is visible.',
    },
    userEvents: {
      openChange: 'Dialog opened or closed. payload.open is the new visibility.',
    },
  },
  AlertDialog: {
    description: 'Blocking confirmation modal.',
    whenToUse: 'Destructive confirm (delete chat). Set open true; host renders title/actions.',
    props: {
      open: 'Whether the alert is visible.',
    },
    userEvents: {
      confirm: 'User confirmed the destructive action.',
      cancel: 'User dismissed without confirming.',
    },
  },
  DropdownMenu: {
    description: 'Menu opened from a trigger button.',
    whenToUse: 'Overflow actions; open when menu should start visible.',
    props: {
      open: 'Controlled menu visibility.',
    },
    userEvents: {
      select: 'User chose a menu item. payload.action identifies the item (host-defined).',
    },
  },
  Popover: {
    description: 'Anchored floating panel.',
    whenToUse: 'Combobox surfaces and contextual panels; usually host-composed with triggers.',
    props: {
      open: 'Whether the popover is visible.',
    },
    userEvents: {
      openChange: 'Popover opened or closed. payload.open is boolean.',
    },
  },
  Tooltip: {
    description: 'Hint on hover/focus for icon-only controls.',
    whenToUse: 'Explain icon buttons in chrome.',
    props: {
      content: 'Tooltip text (string).',
    },
  },
};
