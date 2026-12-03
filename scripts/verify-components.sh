#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-}"
OUT="${2:-verify-results.tsv}"

if [[ -z "$ROOT" || ! -d "$ROOT" ]]; then
  echo "Usage: $0 /path/to/design-ValyxApp [output.tsv]" >&2
  exit 1
fi

SEARCH_ROOT="$ROOT/apps/web/src/app"

# Core names from chat-session component audit §3
NAMES=(
  Button ButtonGroup Input Textarea Checkbox Select Popover Dialog Sheet DataGrid
  AgentUserMessage AgentAssistantText AgentPromptComposer AgentConversationLayout
  ReconciliationWorkspace StatusFilterPopover MultiSelectList WorkingIndicator TurnStepper
)

echo -e "name\tstatus" > "$OUT"

for name in "${NAMES[@]}"; do
  if rg -q "export (function|const|type) ${name}\\b" "$SEARCH_ROOT" 2>/dev/null; then
    status="FOUND"
  elif rg -q "<${name}[\\s/>]" "$SEARCH_ROOT" 2>/dev/null; then
    status="USED-ONLY"
  else
    status="MISSING"
  fi
  echo -e "${name}\t${status}" >> "$OUT"
done

echo "Wrote $OUT"
awk -F'\t' 'NR>1 {c[$2]++} END {for (s in c) print s, c[s]}' "$OUT"