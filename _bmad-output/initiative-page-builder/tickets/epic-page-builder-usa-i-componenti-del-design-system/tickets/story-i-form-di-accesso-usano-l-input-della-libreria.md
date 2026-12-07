---
id: 1
type: story
title: "I form di accesso usano l'Input della libreria"
parent: epic-page-builder-usa-i-componenti-del-design-system
covers: [R1, R2, R3]
after: []
hitl: true
risk: medium
tracker_id: "171"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/171"
tracker_status: backlog
---

# I form di accesso usano l'Input della libreria

## Description

La libreria espone Input da un ingresso pubblico (oggi l'export `.` è vuoto, con un test che lo pretende), login e registrazione lo usano con un placeholder vero e a tutta larghezza, e l'Input scritto a mano si cancella. Gli errori sono legati al campo (`aria-invalid`, `aria-describedby`), annunciati e colorati con i token. Nascono i primi test di `apps/web`, sui due form, eseguiti da `pnpm test`; le story successive li estendono. Si parte quando si toccano i form.

## Requirements

Verify: Login e registrazione funzionano; i test di `apps/web` provano invio, errore legato al campo con `aria-invalid` e `aria-describedby`, e messaggio in una regione annunciata; l'errore colora il campo; `check-types`, `lint`, `test` e `build` sono verdi. A video: schermate prima e dopo dei due form (vuoto, compilato, focus da tastiera, hover, errore) su desktop e mobile, Input in Storybook confrontato con Penpot, giudizio dell'utente.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-page-builder-usa-i-componenti-del-design-system/epic-page-builder-usa-i-componenti-del-design-system.md
