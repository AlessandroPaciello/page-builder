---
id: 48
type: bug
title: "Testo barrato e interlinea dal disegno al codice"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [47]
refined: false
hitl: false
risk: low
tracker_id: "141"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/141"
tracker_status: backlog
---

# Testo barrato e interlinea dal disegno al codice

## Description

Il registro non ha `textDecoration` né l'interlinea: il `line-through` della cella `dropped` di StatusPill si perde senza avviso (P22) e l'interlinea dei wireframe non ha token né classe (P7). La voce di deferred della 2.20 aspettava «un componente reale che li usi»: lo spike 2.44 l'ha trovato.

## Requirements

Verify: Un testo barrato e un'interlinea legata a un token in Penpot producono le loro classi in `styles.ts`, ognuna con il suo test rosso/verde, e una proprietà di testo non espressa resta un avviso che la nomina.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
