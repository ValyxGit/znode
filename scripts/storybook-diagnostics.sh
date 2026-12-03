#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "== Atom story files =="
missing=0
for f in "$ROOT"/src/primitives/*.tsx; do
  base="$(basename "$f" .tsx)"
  [[ "$base" == "utils" ]] && continue
  [[ "$base" == *.stories ]] && continue
  story="$ROOT/src/primitives/${base}.stories.tsx"
  if [[ ! -f "$story" ]]; then
    echo "  MISSING  src/primitives/${base}.stories.tsx"
    missing=$((missing + 1))
  fi
done

TOKEN_STORIES=(ChatCardSurface ShimmerText Disclosure)
for t in "${TOKEN_STORIES[@]}"; do
  if [[ ! -f "$ROOT/src/tokens/${t}.stories.tsx" ]]; then
    echo "  MISSING  src/tokens/${t}.stories.tsx"
    missing=$((missing + 1))
  fi
done

echo "== Story meta (component + autodocs) =="
meta_warn=0
while IFS= read -r story; do
  name="$(basename "$story")"
  if ! rg -q 'component:|atomMeta\(' "$story" 2>/dev/null; then
    echo "  WARN no component: in $name (compound atom — OK if docs describe composition)"
    meta_warn=$((meta_warn + 1))
  fi
  if ! rg -q 'autodocs|atomMeta' "$story" 2>/dev/null; then
    echo "  WARN no autodocs tag in $name"
    meta_warn=$((meta_warn + 1))
  fi
done < <(find "$ROOT/src/primitives" "$ROOT/src/tokens" -name '*.stories.tsx' 2>/dev/null | sort)

if [[ "$missing" -gt 0 ]]; then
  echo "FAIL: $missing required story file(s) missing"
  exit 1
fi

echo "== eslint =="
npm run lint

echo "== types =="
npm run build:types

echo "== storybook build =="
npm run build-storybook

echo "OK: diagnostics passed ($meta_warn soft warnings)"