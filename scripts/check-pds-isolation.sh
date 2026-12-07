#!/usr/bin/env bash
# Verifica che `pds/` stia in piedi da solo: copia i suoi file (tracciati e nuovi
# non ignorati da git) in una cartella vuota fuori dal repo e lì installa,
# compila, controlla i tipi, fa il lint e i test. Un import o una dipendenza
# verso page-builder lì non si risolve. `check-types` serve anche se i test
# passano: vitest cancella gli `import type`.
#
# La cartella nasce con `mktemp` (sotto TMPDIR) e si rimuove all'uscita. Lo
# script esce col codice del primo passo fallito.
set -euo pipefail

fail() {
  echo "✖ pds-isolation: $1" >&2
  exit "${2:-1}"
}

repo="$(cd "$(dirname "$0")/.." && pwd -P)"
work=""
trap '[ -z "$work" ] || rm -rf "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
work="$(mktemp -d)"
work="$(cd "$work" && pwd -P)"

case "$work/" in
  "$repo"/*) fail "la cartella di prova $work è dentro il repo: punta TMPDIR altrove." ;;
esac

# Un file tracciato ma cancellato dall'albero di lavoro resta nell'indice: si salta.
cd "$repo"
git ls-files -z --cached --others --exclude-standard -- pds >"$work/files"
while IFS= read -r -d '' file; do
  if [ -e "$file" ] || [ -L "$file" ]; then printf '%s\0' "$file"; fi
done <"$work/files" | tar --null --files-from=- -cf - | tar -xf - -C "$work"
[ -f "$work/pds/package.json" ] || fail "la copia di pds/ è vuota."

unset PDS_ROOT
cd "$work/pds"
for step in "install --frozen-lockfile" build check-types lint test; do
  echo "▶ pds-isolation: pnpm $step"
  status=0
  # shellcheck disable=SC2086 # il passo può avere un argomento
  pnpm $step || status=$?
  [ "$status" -eq 0 ] || fail "passo «pnpm $step» fallito (codice $status)." "$status"
done
echo "✔ pds-isolation: pds/ passa da solo."
