#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PATTERN='Tds[A-Z]|tdsCard|tdsDate|tdsLive|validTdsScope|isTdsIsoDate|TdsScope|MultiSelectScopeBlock|SingleSelectListBlock|DateRangeBlock|FileUploadBlock|PortalConnectBlock|EmailDraftBlock|CustomerScopeBlock|ChoiceBlock|ChoiceQuestion|reconciliation|Income Tax|Form 26AS'

for dir in "$ROOT/src/chat-session"; do
  if matches=$(rg -n "$PATTERN" "$dir" 2>/dev/null || true); then
    if [[ -n "$matches" ]]; then
      echo "Generic UI leak found:" >&2
      echo "$matches" >&2
      exit 1
    fi
  fi
done

for tier in atoms molecules; do
  for d in "$ROOT/src/chat-session/$tier"/*; do
    [[ -d "$d" ]] || continue
    name="$(basename "$d")"
    [[ "$name" == "stories" ]] && continue
    [[ -f "$d/$name.tsx" ]] || continue
    [[ -f "$d/$name.schema.ts" ]] || { echo "Missing schema: $d/$name.schema.ts" >&2; exit 1; }
  done
done

for d in "$ROOT/src/chat-session/organisms"/*; do
  [[ -d "$d" ]] || continue
  name="$(basename "$d")"
  [[ -f "$d/$name.tsx" ]] || continue
  [[ -f "$d/$name.schema.ts" ]] || { echo "Missing schema: $d/$name.schema.ts" >&2; exit 1; }
  rg -q 'validateChatProps' "$d/$name.tsx" || { echo "Missing validateChatProps in $d/$name.tsx" >&2; exit 1; }
done

node --experimental-strip-types scripts/verify-chat-samples.mjs
node scripts/verify-registry-callbacks.mjs
node scripts/verify-llm-registry-coverage.mjs
node scripts/verify-llm-schema-parity.mjs

echo "verify-generic-ui: OK"