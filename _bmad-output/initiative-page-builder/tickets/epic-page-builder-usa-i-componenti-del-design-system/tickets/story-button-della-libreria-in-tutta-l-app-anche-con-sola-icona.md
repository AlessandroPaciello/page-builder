---
id: 2
type: story
title: "Button della libreria in tutta l'app, anche con sola icona"
parent: epic-page-builder-usa-i-componenti-del-design-system
covers: [R1, R2, R3]
after: [1, 2.49, 2.50, 2.51, 2.52, 2.53]
hitl: true
risk: medium
tracker_id: "172"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/172"
tracker_status: backlog
---

# Button della libreria in tutta l'app, anche con sola icona

## Description

Usa l'ingresso pubblico aperto dalla 7.1. Button si disegna o completa in Penpot, si genera e sostituisce quello scritto a mano in form, testata e trigger dei due menu. Il contratto di oggi ha testo obbligatorio e misure `sm`, `md`, `lg`: il cambio tema usa il pulsante con sola icona e nome accessibile portato dall'epica 2 del design system. «Sign In» in testata resta una navigazione di Next senza un pulsante dentro un link (il contratto oggi chiede in `href` un URL assoluto). I colori scritti a mano nei link dei form spariscono, e il test del menu, che importa il Button a mano, si adegua.

## Requirements

Verify: Invio dei form, passaggio tra login e registrazione, «Sign In» in testata e apertura dei due menu funzionano da mouse e tastiera, nessun elemento interattivo ne contiene un altro, i test di `apps/web` coprono questi percorsi, e `check-types`, `lint`, `test` e `build` sono verdi. A video: schermate prima e dopo di ogni variante usata (normale, hover, focus, disabilitato) su desktop e mobile, Storybook confrontato con Penpot, giudizio dell'utente.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-page-builder-usa-i-componenti-del-design-system/epic-page-builder-usa-i-componenti-del-design-system.md

## Notes

- Unknown: L'epica 2 di initiative-design-system (contratto di componente e icone) è chiusa?
