---
tracker_id: "180"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/180"
type: epic
title: "La pipeline regge un catalogo nuovo"
parent: initiative-design-system
covers: [R18]
sources: []
companions: []
risk: medium
refined: false
---

# La pipeline regge un catalogo nuovo

## Description

Lo spike 2.44 di page-builder ha provato la suite pds su un catalogo nuovo e ha trovato difetti nel tema, nel registro, nello scaffold e nelle story generate; resta poi aperta la domanda su come il server `pds` si accorge dei contratti cambiati. Erano entry dell'epica design system di page-builder (2.43, 2.47–2.53) e arrivano qui perché il codice che correggono vive in `pds/`. Vengono prima della prova con bmad-ui, che costruisce proprio un catalogo nuovo.

## Outcome

Chi costruisce un catalogo nuovo con pds (bmad-ui per primo) ottiene tema, scaffold e story corretti senza ritocchi a mano.

## Done when

- Un tema da un seme nuovo compila e fa il giro seme → Penpot → CSS senza perdere valori.
- Lo scaffold produce HTML valido e rende le parti presenti solo in alcune celle solo dove il disegno le ha.
- Le story `@generated` mostrano i valori di Penpot, e le story scritte a mano dello spike non servono più.
- Una modifica di un contratto non arriva mai in silenzio a una chiamata `pds` con i contratti vecchi.
- La CI di `pds/` è verde, compresa la verifica di isolamento.

## Boundaries

- Fuori: il contratto di componente e le icone (epica 2), il modulo pds (epica 3).
- Fuori: i componenti del catalogo di page-builder (epica 6) e quelli di bmad-ui (epica 5).
- Touch point: `pds/` — pipeline, server `pds`, generatori; owner: questa epica per le correzioni.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- spike — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md

## Notes

- Decision: 2026-12-08 — le entry 2.43 e 2.47–2.53 di page-builder passano a questa epica nuova: il codice che toccano è in `pds/` dopo l'epica 1. Ordine e accorpamenti restano quelli decisi il 2026-12-06 (2.47 → 2.48 → 2.49; 2.50 e 2.51 prima di 2.52 e 2.53). Sta subito dopo l'epica 1 perché bmad-ui, che costruisce un catalogo nuovo, ne incontrerebbe i difetti.
