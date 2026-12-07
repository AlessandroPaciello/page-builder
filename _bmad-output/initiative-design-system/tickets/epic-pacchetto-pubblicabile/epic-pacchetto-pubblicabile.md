---
type: epic
title: "Il pacchetto dei componenti è pubblicato"
parent: initiative-design-system
covers: [R12]
sources: []
companions: []
risk: high
refined: false
---

# Il pacchetto dei componenti è pubblicato

## Description

Un pacchetto con JS, tipi, CSS compilato e tema è pubblicato, con react e base-ui forniti dal progetto ospite; il progetto ospite non adotta Tailwind v4. L'epica apre con uno spike sul CSS (strada b): reset, conflitti di classi, layer, temi via data-attribute.

## Outcome

Un progetto ospite installa il pacchetto pubblicato e mostra un componente col suo tema senza Tailwind v4.

## Done when

- Lo spike sul CSS (b) risponde su reset, prefisso delle classi, layer e temi via data-attribute.
- Il pacchetto è pubblicato con JS, tipi, CSS compilato e tema.
- I contratti di componente si importano da un ingresso separato del pacchetto pubblicato; la build di chi importa solo un componente non li contiene.
- Un progetto ospite lo installa e mostra un componente col tema, senza Tailwind v4 nel proprio build.

## Boundaries

- Fuori: l'adozione in bmad-ui e in page-builder (epiche 5 e 6).
- Touch point: `packages/ui` e `packages/tokens` (build come libreria); owner: epic-design-system-come-progetto-separato.
- Must not change: una sola libreria UI.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries

## Notes

- Decision: lo spike sul CSS (b) non ha prerequisiti e parte in parallelo con l'epica 1; è la parte più rischiosa e non dipende da pds.
- Decision: 2026-12-07 — l'epica aspetta la 2 (contratto di componente): si pubblica una volta, con i contratti; il nome dell'ingresso si decide in questa epica. Lo spike sul CSS resta senza prerequisiti.
