---
id: 4
type: bug
title: "Dimensionamento hug nel codice: radice, testo e istanze"
parent: epic-la-pipeline-regge-un-catalogo-nuovo
covers: []
after: [3]
refined: false
hitl: false
risk: low
tracker_id: "142"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/142"
tracker_status: backlog
---

# Dimensionamento hug nel codice: radice, testo e istanze

## Description

Una radice hug in Penpot esce `flex` e si allarga a tutto il contenitore (P26, già sul Chip della 2.29 e sul Badge della 2.40); un testo `auto-width` non diventa `whitespace-nowrap` e un'istanza hug in una riga non diventa `shrink-0`, così con 1–2 px di differenza il testo va a capo dentro pillole e badge (P35). Tocca solo le classi di `styles.ts`, non lo scaffold.

## Requirements

Verify: Una radice hug genera `inline-flex` o `w-fit`, un testo `auto-width` genera `whitespace-nowrap` e un'istanza hug in una riga flex genera `shrink-0`, ognuno con un test rosso/verde nel livello 1 della CI.

## References

- parent — _bmad-output/initiative-design-system/tickets/epic-la-pipeline-regge-un-catalogo-nuovo/epic-la-pipeline-regge-un-catalogo-nuovo.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
