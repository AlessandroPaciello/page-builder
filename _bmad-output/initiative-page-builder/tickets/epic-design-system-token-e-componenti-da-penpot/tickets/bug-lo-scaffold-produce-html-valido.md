---
id: 50
type: bug
title: "Lo scaffold produce HTML valido"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: []
refined: false
hitl: false
risk: low
tracker_id: "143"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/143"
tracker_status: backlog
---

# Lo scaffold produce HTML valido

## Description

Lo scaffold sceglie l'elemento dal nome del layer (`ELEMENT_HINTS`, `core/verify.ts:261`): un layer `label` diventa `<label>` fuori da un form e dentro un `<button>` (HTML non valido), e il `<button>` esce senza `type` (P23, P28). axe non rileva nessuno dei due.

## Requirements

Verify: Uno scaffold con un layer `label` non produce `<label>` senza un controllo associato, nessun elemento interattivo ne contiene un altro, e ogni `<button>` ha `type="button"`, con test rosso/verde.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
