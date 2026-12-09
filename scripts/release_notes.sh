#!/usr/bin/env bash
# Prints a CHANGELOG entry for the commits in a git range, grouped by their
# conventional-commit type. Used by .github/workflows/release.yml.
#
#   bash scripts/release_notes.sh <range> <version> [date]
#   bash scripts/release_notes.sh v2.0.0..HEAD v2.1.0
#
# A range without ".." (for example "v1.0.1") means "everything up to that ref".

set -euo pipefail

RANGE="${1:?usage: release_notes.sh <range> <version> [date]}"
VERSION="${2:?usage: release_notes.sh <range> <version> [date]}"
DATE="${3:-$(date +%Y-%m-%d)}"

# Every commit subject in the range except the release commits themselves
subjects="$(git log --no-merges --format='%s (%h)' "$RANGE" |
  grep -vE '^chore(\(release\))?: (bump version|release|v[0-9])' |
  awk '{ s = $0; sub(/ \([0-9a-f]+\)$/, "", s); if (!seen[s]++) print }' || true)"

# "fix(lab04): use total_amount (abc123)" -> "- **lab04**: use total_amount (abc123)"
bullets() {
  sed -E 's/^[a-z]+\(([^)]*)\)!?: */- **\1**: /; s/^[a-z]+!?: */- /'
}

section() {
  local title="$1" pattern="$2" lines
  lines="$(printf '%s\n' "$subjects" | grep -E "$pattern" || true)"
  [ -z "$lines" ] && return 0
  printf '\n### %s\n\n' "$title"
  printf '%s\n' "$lines" | bullets
}

printf '## [%s] - %s\n' "$VERSION" "$DATE"
section "Breaking changes" '^[a-z]+(\([^)]*\))?!:'
section "Features" '^feat(\([^)]*\))?:'
section "Fixes" '^fix(\([^)]*\))?:'
section "Documentation" '^docs(\([^)]*\))?:'
section "CI and tooling" '^(ci|build|chore|refactor|style|test|perf)(\([^)]*\))?:'
section "Dependencies" '^deps(\([^)]*\))?:'

# Anything without a conventional prefix (for example group submissions)
others="$(printf '%s\n' "$subjects" | grep -vE '^[a-z]+(\([^)]*\))?!?:' | grep -v '^$' || true)"
if [ -n "$others" ]; then
  printf '\n### Other\n\n'
  printf '%s\n' "$others" | sed 's/^/- /'
fi
