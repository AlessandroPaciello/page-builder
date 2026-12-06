---
title: 'La regola sul fingerprint cita una SCHEMA_VERSION che non è più vera'
type: 'bugfix'
ticket: 'bug-contract-rules-schema-version-falso'
created: '2026-12-06'
status: 'built'
baseline_revision: 'af1e2d2ec7e48d93cef45f989be361705bc4e596'
route: 'oneshot'
route_source: 'auto'
risk: 'low'
review: 'none'
review_source: 'pinned'
lenses_ran: []
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** contract-rules.md dà la 6 come versione non rilasciata, ma SCHEMA_VERSION vale 10.

**Approach:** Togliere il numero e dire come verificare che una versione sia rilasciata; stesso trattamento per gli esempi datati di contract-rules.md e contract-new.md.

</frozen-after-approval>

## Implementation Notes

Correzione di testo in due file di pds-design. Revisione saltata (`review: none`): modifica di poche righe senza logica; la verifica è un `grep` sul testo.

## Verification

**Commands:**
- `grep -rnE 'in questo branch|SCHEMA_VERSION` 6' skills/pds/pds-design/references` -- expected: nessun risultato
