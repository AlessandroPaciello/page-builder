---
type: epic
title: "page-builder passa al pacchetto"
parent: initiative-design-system
covers: [R14]
sources: []
companions: []
risk: high
refined: false
---

# page-builder passa al pacchetto

## Description

page-builder usa il pacchetto al posto dei suoi domini e token locali, prima come dipendenza `link:` e poi come pacchetto pubblicato; l'editor continua a funzionare e non resta una copia parallela.

## Outcome

L'editor di page-builder gira sul pacchetto del design system senza `packages/ui/src/domains` né `packages/tokens` locali.

## Done when

- page-builder dipende dal pacchetto e non tiene i domini e i token locali.
- I test e la build dell'editor passano sul pacchetto.
- Il contratto dell'editor richiama il contratto di componente.

## Boundaries

- Fuori: l'editor (`packages/ui/src/editor`), i blocchi Puck e le composizioni: restano in page-builder.
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/contracts`; owner: questa epica per page-builder.
- Must not change: una sola libreria UI; l'editor continua a funzionare.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries
