---
id: 2
type: story
title: "Libreria componenti accessibile"
parent: epic-page-builder-passa-al-pacchetto
covers: []
after: [1]
hitl: false
risk: low
tracker_id: "91"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/91"
tracker_status: backlog
---

# Libreria componenti accessibile

## Description

La libreria dei domini (data-display, inputs, feedback, layout, navigation, overlays, commerce) vive in `pds/packages/ui/src/domains`, ciascun componente con contratto dell'editor, `styles.ts` e story `@generated` e componente dello sviluppatore, conforme alla a11y baseline. Nasce dai componenti delle 2.31 e 2.40 di page-builder e dal Carousel (6.1).

## Requirements

Verify: Ogni componente interattivo ha focus visibile WCAG AA, stato comunicato da testo + colore e ARIA corretto, axe è verde su ogni story generata, e `pds/` non importa niente di page-builder (verifica di isolamento della CI).

## References

- parent — _bmad-output/initiative-design-system/tickets/epic-page-builder-passa-al-pacchetto/epic-page-builder-passa-al-pacchetto.md
