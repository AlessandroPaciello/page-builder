---
id: 4
type: story
title: "Menu utente e cambio tema sul menu della libreria"
parent: epic-page-builder-usa-i-componenti-del-design-system
covers: [R1, R2, R3]
after: [2, 2.51]
hitl: true
risk: medium
tracker_id: "174"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/174"
tracker_status: backlog
---

# Menu utente e cambio tema sul menu della libreria

## Description

Il menu a tendina passa in libreria, disegnato in Penpot con il comportamento Base UI e gli stessi comportamenti coperti dai test; menu utente e cambio tema lo usano e la copia scritta a mano si cancella. È il primo componente della libreria con Base UI (attenzione al doppio React in vitest e Storybook, vedi lo spike 1.1 del design system). I gate di `packages/ui` che si appoggiano al menu si adeguano: smoke delle story di `editor/`, la classe `.min-w-32` in `theme-in-css.test.ts` e il glob delle story in `theme-gates.json`.

## Requirements

Verify: Apertura, frecce, `Escape`, ritorno del focus, uscita dall'account e cambio tema funzionano (classe `dark` su `<html>`, icona sole/luna, scelta conservata dopo il ricaricamento), i test del menu passano in `pds/`, quelli di `apps/web` coprono uscita e cambio tema, e `check-types`, `lint`, `test` e `build` sono verdi. A video: schermate prima e dopo dei due menu aperti (voce evidenziata, voce distruttiva) su desktop e mobile, Storybook confrontato con Penpot, giudizio dell'utente.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-page-builder-usa-i-componenti-del-design-system/epic-page-builder-usa-i-componenti-del-design-system.md

## Notes

- Unknown: L'epica 2 di initiative-design-system (contratto di componente e icone) è chiusa?
