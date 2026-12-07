---
id: 6
type: story
title: "Le notifiche vengono dalla libreria"
parent: none
covers: []
after: []
assignee: ""
refined: false
hitl: true
risk: low
tracker_id: "177"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/177"
tracker_status: backlog
---

# Le notifiche vengono dalla libreria

## Description

Toaster si disegna in Penpot, si completa in `pds/` e sostituisce quello scritto a mano; la libreria riceve il tema dall'app e non dipende da `next-themes`. Gli errori bloccanti si annunciano con `role="alert"`, che la libreria delle notifiche di oggi non dà da sola. Il gate di `packages/ui` che cerca variabili del tema nei sorgenti di `editor/` si adegua.

## Requirements

Verify: le notifiche di login e registrazione compaiono e sono annunciate secondo la a11y baseline, la copia a mano non esiste più e `check-types`, `lint`, `test` e `build` sono verdi. A video, in tema chiaro: toast di successo e di errore prima e dopo, Storybook confrontato con Penpot, giudizio dell'utente.

## References

- epic — _bmad-output/initiative-page-builder/tickets/epic-page-builder-usa-i-componenti-del-design-system/epic-page-builder-usa-i-componenti-del-design-system.md, section Constraints
- initiative — _bmad-output/initiative-design-system/tickets/epic-contratto-di-componente-e-icone/epic-contratto-di-componente-e-icone.md
- companion — _bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md

## Notes

- Decision: 2026-12-07 — senza scadenza: si fa solo quando serve toccare il componente, e fino ad allora resta in page-builder.
- Unknown: l'epica 2 di initiative-design-system (contratto di componente e icone) è chiusa?
