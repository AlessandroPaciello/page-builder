---
type: epic
title: "bmad-ui costruisce il suo catalogo con pds"
parent: initiative-design-system
covers: [R13]
sources: []
companions: []
risk: medium
refined: false
---

# bmad-ui costruisce il suo catalogo con pds

## Description

bmad-ui è il primo progetto, dopo page-builder, a usare pds: con BMad e il modulo pds installati legge i componenti dal suo wireframe, li costruisce in un suo file Penpot di design system e li genera nel proprio repo, con la palette `status-*` e le card fluide decise nello spike 2.44. Non usa il pacchetto pubblicato: la prova è che pds funziona come strumento su un progetto che non è page-builder.

## Outcome

bmad-ui mostra i componenti del suo catalogo, disegnati in un suo file Penpot e generati da pds, col loro tema.

## Done when

- Nel repo bmad-ui sono installati BMad e il modulo pds, con `bmad setup pds`.
- I componenti del wireframe di bmad-ui sono in un suo file Penpot di design system, con tema e contratti di componente.
- La build di bmad-ui rende quei componenti col tema, generati da pds senza ritocchi a mano.
- La palette `status-*` e le card fluide dello spike sono nel catalogo di bmad-ui.

## Boundaries

- Fuori: le schermate e i flussi di bmad-ui oltre all'installazione e al catalogo.
- Fuori: il pacchetto pubblicato (epica 4) e il catalogo di page-builder (epica 6).
- Touch point: il repo bmad-ui; owner: questa epica.
- Touch point: `pds/` — pipeline e server usati da bmad-ui; owner: epic-la-pipeline-regge-un-catalogo-nuovo per le correzioni.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries
- design — https://github.com/AlessandroPaciello/bmad-ui (wireframe)

## Notes

- Decision: 2026-12-08 — bmad-ui usa pds come strumento con un catalogo suo, non il pacchetto pubblicato, e la prova viene prima dell'epica 4. Il titolo cambia da «bmad-ui adotta il pacchetto»; la cartella resta.
- Waits on epic-la-pipeline-regge-un-catalogo-nuovo because: un catalogo nuovo incontrerebbe i difetti trovati dallo spike 2.44.
- Waits on epic-contratto-di-componente-e-icone because: bmad-ui non ha contratti dell'editor, i suoi componenti hanno bisogno del contratto di componente.
- Waits on epic-modulo-pds because: bmad-ui installa il modulo con `bmad setup pds`, ed è il progetto vuoto di R10.
- Open question: come arriva il codice di `pds/` in bmad-ui prima del pacchetto pubblicato (dipendenza git, `link:` a un clone locale, `bin`); si decide nella prima story.
- Open question: BMad non è installato nel repo bmad-ui; l'installazione è un passo con una persona nella prima story.
