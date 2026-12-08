#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

missing=0

echo "== Chat session atoms =="
ATOM_FOLDERS=(AlertDialog Button ButtonGroup Card CardIcon ChatCardHeader ChatCardSurface Checkbox Combobox DateField Dialog Disclosure DropdownMenu FileDropTarget Input InputGroup Kbd Label MultiSelectList PillTabs Popover RadioGroup ScopedSearchCheckboxList ScrollArea Select Separator ShimmerText Skeleton Textarea Tooltip)
for name in "${ATOM_FOLDERS[@]}"; do
  if [[ ! -f "$ROOT/src/chat-session/atoms/${name}/${name}.tsx" ]]; then
    echo "  MISSING  chat-session/atoms/${name}/${name}.tsx"
    missing=$((missing + 1))
  fi
done

ATOM_STORIES_WITHOUT_MULTI=(AlertDialog Button ButtonGroup Card CardIcon ChatCardHeader ChatCardSurface Checkbox Combobox DateField Dialog Disclosure DropdownMenu FileDropTarget Input InputGroup Kbd Label PillTabs Popover RadioGroup ScrollArea Select Separator ShimmerText Skeleton Textarea Tooltip)
for name in "${ATOM_STORIES_WITHOUT_MULTI[@]}"; do
  if [[ ! -f "$ROOT/src/chat-session/atoms/${name}/${name}.stories.tsx" ]]; then
    echo "  MISSING  chat-session/atoms/${name}/${name}.stories.tsx"
    missing=$((missing + 1))
  fi
done

echo "== Chat session molecules =="
PATTERN_STORIES=(
  choice-options-list.stories.tsx
  multi-select-scope.stories.tsx
  multi-select-list.stories.tsx
  date-range.stories.tsx
  file-and-portal.stories.tsx
  transcript-chrome.stories.tsx
  structured-edit.stories.tsx
  display-and-details.stories.tsx
)
for f in "${PATTERN_STORIES[@]}"; do
  if [[ ! -f "$ROOT/src/chat-session/molecules/stories/$f" ]]; then
    echo "  MISSING  chat-session/molecules/stories/$f"
    missing=$((missing + 1))
  fi
done

echo "== Chat session organisms =="
ORGANISM_STORIES=(
  organisms/Registry.stories.tsx
  organisms/TabbedMultiSelect/TabbedMultiSelect.stories.tsx
  organisms/ChoiceList/ChoiceList.stories.tsx
  organisms/DateRangePicker/DateRangePicker.stories.tsx
  organisms/FileSourcePicker/FileSourcePicker.stories.tsx
  organisms/ConnectionForm/ConnectionForm.stories.tsx
  organisms/StructuredForm/StructuredForm.stories.tsx
  organisms/QuestionFrame/QuestionFrame.stories.tsx
)
for f in "${ORGANISM_STORIES[@]}"; do
  if [[ ! -f "$ROOT/src/chat-session/$f" ]]; then
    echo "  MISSING  chat-session/$f"
    missing=$((missing + 1))
  fi
done

if [[ ! -f "$ROOT/docs/atoms-chat-catalog.md" ]]; then
  echo "  MISSING  docs/atoms-chat-catalog.md"
  missing=$((missing + 1))
fi

if [[ "$missing" -gt 0 ]]; then
  echo "FAIL: $missing required file(s) missing"
  exit 1
fi

echo "== eslint =="
npm run lint

echo "== storybook build =="
npm run build-storybook

echo "OK: Storybook diagnostics passed"