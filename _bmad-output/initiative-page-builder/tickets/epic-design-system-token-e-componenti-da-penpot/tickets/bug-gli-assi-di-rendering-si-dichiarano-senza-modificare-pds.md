---
id: 46
type: bug
title: "Gli assi di rendering si dichiarano senza modificare pds"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [45]
refined: false
hitl: false
risk: medium
tracker_id: "139"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/139"
tracker_status: backlog
---

# Gli assi di rendering si dichiarano senza modificare pds

## Description

Gli assi di rendering (`open`, `removable`, `checked`, …) sono scritti nel codice della pipeline (`RENDERING_AXES`, `core/rendering.ts:44-54`) e letti da verify, generate e group-variants: un componente nuovo con un asse di rendering richiede di modificare pds, contro il criterio di SPEC R2 «senza codice per componente nella pipeline». Nello spike 2.44 l'asse `linked` della LinkedCard è diventato un asse `option` per questo (P1).

## Requirements

Verify: Un componente nuovo dichiara un asse di rendering senza toccare `packages/scripts`, verify e generate lo trattano come gli assi dichiarati oggi, e i componenti esistenti generano output identico byte per byte.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
