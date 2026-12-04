#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CHAT_ATOMS=(
  alert-dialog button button-group card checkbox combobox date-field
  dialog dropdown-menu input input-group kbd label pill-tabs popover
  radio-group scroll-area select separator skeleton textarea tooltip
)

TOKEN_STORIES=(ChatCardSurface ShimmerText Disclosure)

echo "== Chat session atom stories =="
missing=0
for base in "${CHAT_ATOMS[@]}"; do
  story="$ROOT/src/primitives/${base}.stories.tsx"
  if [[ ! -f "$story" ]]; then
    echo "  MISSING  primitives/${base}.stories.tsx"
    missing=$((missing + 1))
  fi
  if ! rg -q 'Molecules/Chat session/Atoms' "$story" 2>/dev/null; then
    echo "  WARN  $base.stories.tsx title should be Molecules/Chat session/Atoms/..."
  fi
done
for t in "${TOKEN_STORIES[@]}"; do
  if [[ ! -f "$ROOT/src/tokens/${t}.stories.tsx" ]]; then
    echo "  MISSING  tokens/${t}.stories.tsx"
    missing=$((missing + 1))
  fi
done

echo "== Chat session molecules =="
for domain in thread layout messages chrome rail turns selection questions details drafts composer; do
  if ! find "$ROOT/src/molecules/chat-session/$domain" -name '*.stories.tsx' 2>/dev/null | grep -q .; then
    echo "  MISSING  stories under chat-session/$domain"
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