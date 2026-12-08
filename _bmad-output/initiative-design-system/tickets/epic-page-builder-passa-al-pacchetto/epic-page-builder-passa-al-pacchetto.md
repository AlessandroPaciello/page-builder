---
tracker_id: "181"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/181"
type: epic
title: "page-builder passa al pacchetto"
parent: initiative-design-system
covers: [R14, R19]
sources: []
companions: []
risk: high
refined: false
---

# page-builder passa al pacchetto

## Description

page-builder passa dal `link:` verso `pds/` (messo dall'epica 1) al pacchetto pubblicato; l'editor continua a funzionare e non resta una copia parallela. Prima completa nella libreria il catalogo di page-builder: il Carousel (6.1) e la libreria accessibile (6.2), arrivate dall'epica design system di page-builder.

## Outcome

L'editor di page-builder gira sul pacchetto pubblicato del design system, senza `link:` né copie locali.

## Done when

- page-builder dipende dal pacchetto pubblicato e non dal `link:` verso `pds/`.
- I test e la build dell'editor passano sul pacchetto.
- Il catalogo di page-builder è completo, Carousel compreso, con axe verde su ogni story generata.
- Il contratto dell'editor richiama il contratto di componente.

## Boundaries

- Fuori: l'editor (`packages/ui/src/editor`), i blocchi Puck e le composizioni: restano in page-builder.
- Touch point: `pds/packages/tokens`, `pds/packages/ui/src/domains` (il catalogo di page-builder) e `packages/contracts` di page-builder; owner: questa epica per page-builder.
- Must not change: una sola libreria UI; l'editor continua a funzionare.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries

## Notes

- Decision: 2026-12-08 — arrivano 2.41 (Carousel, ora 6.1) e 2.32 (libreria accessibile, ora 6.2) da page-builder, con le stesse issue GitHub: sono il catalogo di page-builder e il loro codice è in `pds/`. I prerequisiti che avevano in page-builder (2.31, 2.40, 2.44) sono chiusi; resta 6.2 dopo 6.1. Il contratto della sezione Carousel resta in `packages/contracts` di page-builder (C3).
- Decision: 2026-12-08 — nasce l'entry 6.3 «page-builder usa il pacchetto pubblicato al posto del link:», l'unica che aspetta le epiche 4 e 5: Carousel e libreria non ne hanno bisogno e possono partire prima. L'epica resta da raffinare.
