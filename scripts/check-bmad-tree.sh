#!/usr/bin/env bash
# Controllo dell'albero dei ticket BMad (docs/bmad-writing-conventions.md, sezione "Controllo").
# Usa solo tickets.py di BMad: per ogni initiative in _bmad-output fallisce se ci sono
# dipendenze `after` non risolte o non dichiarate, ordine incoerente o drift tra
# tickets.toml e i file dei ticket. Non dipende dall'iniziativa attiva (che è personale).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
tickets="$root/_bmad/method/scripts/tickets.py"
status=0

for dir in "$root"/_bmad-output/initiative-*/; do
  name="$(basename "$dir")"
  [ -d "$dir/tickets" ] || continue
  # uv legge le dipendenze dall'header PEP 723 di tickets.py (pyyaml dalla 7.x).
  if ! out="$(uv run --quiet "$tickets" --project-root "$root" status "$name" 2>&1)"; then
    echo "✗ $name: tickets.py non legge l'albero"
    echo "$out"
    status=1
    continue
  fi
  if ! report="$(printf '%s' "$out" | python3 -c '
import json, sys
d = json.load(sys.stdin)
problems = []
for key in ("unpinned_after", "undeclared_after", "order_conflict"):
    if d.get(key):
        problems.append(f"{key}: {json.dumps(d[key], ensure_ascii=False)}")
for t in d.get("tickets", []):
    if t.get("drift"):
        where = "%s#%s" % (t.get("epic"), t.get("id"))
        problems.append("drift su " + where + ": " + json.dumps(t["drift"], ensure_ascii=False))
print("\n".join(problems))
sys.exit(1 if problems else 0)
')"; then
    echo "✗ $name"
    echo "$report"
    status=1
  else
    echo "✓ $name"
  fi
done

exit $status
