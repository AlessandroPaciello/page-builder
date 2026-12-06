---
title: 'La regola sul comportamento dice che Badge e ShopCard non esistono'
type: 'bugfix'
ticket: 'bug-pds-code-behaviour-componenti-della-231'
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

**Problem:** behaviour.md cita Badge, ShopCard e Carousel come componenti della 2.31, ma Badge e ShopCard esistono già.

**Approach:** Togliere la parentesi: la regola «si lavora solo sul componente dato» basta.

</frozen-after-approval>

## Implementation Notes

Correzione di testo in pds-code. Revisione saltata (`review: none`): modifica di poche righe senza logica; la verifica è un `grep` sul testo.

## Verification

**Commands:**
- `grep -rn '2\.31' skills/pds/pds-code/references` -- expected: nessun risultato
