---
id: 3
type: story
title: "Label della libreria nei form"
parent: epic-page-builder-usa-i-componenti-del-design-system
covers: [R1, R2, R3]
after: [1]
hitl: true
risk: low
tracker_id: "173"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/173"
tracker_status: backlog
---

# Label della libreria nei form

## Description

Usa l'ingresso pubblico aperto dalla 7.1. Label si disegna in Penpot e si genera; il `<label>` con `htmlFor` lo scrive lo sviluppatore nel componente, perché lo scaffold (8.5 di initiative-design-system, ex 2.50) non ne emette uno senza controllo. Sostituisce quella scritta a mano in login e registrazione.

## Requirements

Verify: Il click sull'etichetta porta il focus al suo campo, i test di `apps/web` trovano ogni campo dalla sua etichetta, e `check-types`, `lint`, `test` e `build` sono verdi. A video: schermate prima e dopo dei due form (allineamento e spaziatura) su desktop e mobile, Storybook confrontato con Penpot, giudizio dell'utente.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-page-builder-usa-i-componenti-del-design-system/epic-page-builder-usa-i-componenti-del-design-system.md

## Notes

- Unknown: L'epica 2 di initiative-design-system (contratto di componente e icone) è chiusa?
