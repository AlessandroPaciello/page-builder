---
id: 52
type: bug
title: "Testo fisso diverso per cella: avviso e icona proposta dallo scaffold"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [50, 51]
refined: false
hitl: false
risk: low
tracker_id: "145"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/145"
tracker_status: backlog
---

# Testo fisso diverso per cella: avviso e icona proposta dallo scaffold

## Description

Usa `characters` nella `Lettura`, portato dalla 2.51. Il glifo del layer `icon` di StatusPill (testo fisso diverso per cella) non arriva nel codice: lo scaffold rende uno `<span data-slot="icon" />` vuoto senza avviso e lo stato resta affidato al solo colore (P21). `penpot-pipeline.md` dice che l'icona la propone lo scaffold: oggi non lo fa.

## Requirements

Verify: Un layer di testo con caratteri diversi tra le celle dà un avviso che nomina layer e celle, e lo scaffold di una parte icona propone l'icona con un commento o un segnaposto dichiarato, con test rosso/verde.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
