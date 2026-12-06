---
id: 51
type: bug
title: "Le story `@generated` mostrano i valori di Penpot"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2, R3]
after: []
refined: false
hitl: true
risk: medium
tracker_id: "144"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/144"
tracker_status: backlog
---

# Le story `@generated` mostrano i valori di Penpot

## Description

Le story generate usano il nome del field come testo, lasciano vuoti i field facoltativi, non hanno misure e nominano le celle `True`/`False`: non rappresentano Penpot, e nello spike 2.44 sono state sostituite da story a mano `*.penpot.stories.tsx` (P24). Requisiti dell'utente: testi delle celle (il lettore oggi non porta `characters`), valori delle istanze annidate e field facoltativi presenti nella cella, larghezza della cella se hug o fissa, una story per cella con nomi leggibili; poi si tolgono i file a mano e il glob di Storybook torna quello originale. Porta `characters` nella `Lettura`, che serve anche alla 2.52. Si affianca al `sample` per field della 2.40, senza sostituirlo.

## Requirements

Verify: Su un componente con istanze annidate, field facoltativi e un asse booleano (come la LinkedCard dello spike 2.44), ogni story `@generated` mostra i testi, le istanze e la larghezza della sua cella in Penpot con un nome leggibile, il giudizio dell'utente in Storybook è positivo, e axe e lo smoke delle story restano verdi.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md

## Notes

- Aperto: da dove pds prende un nome leggibile per i valori `true`/`false` di un asse; se dalla dichiarazione degli assi della 2.46, questa entry va dopo la 2.46.
