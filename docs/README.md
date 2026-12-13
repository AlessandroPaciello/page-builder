# Documentazione — page-builder

Documentazione del codice. Planning e specifiche stanno nel repo [`page-builder-planning`](https://github.com/AlessandroPaciello/page-builder-planning).

## Documentazione autorevole

| Cosa cerchi | Documento |
|---|---|
| Architettura: paradigma esagonale, invarianti, dipendenze consentite | [`ARCHITECTURE-SPINE.md`](https://github.com/AlessandroPaciello/page-builder-planning/blob/main/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md) |
| Contratto del "cosa" (CAP-1..CAP-14) | [`SPEC.md`](https://github.com/AlessandroPaciello/page-builder-planning/blob/main/_bmad-output/initiative-page-builder/spec-page-builder/SPEC.md) |
| Design system, pipeline Penpot, RBAC, glossario | [companions dello SPEC](https://github.com/AlessandroPaciello/page-builder-planning/tree/main/_bmad-output/initiative-page-builder/spec-page-builder/) |
| Accessibilità (WCAG 2.1 AA) | [`a11y-baseline.md`](./a11y-baseline.md) |
| Piano di costruzione epic per epic | [ticket tree — `initiative-page-builder/`](https://github.com/AlessandroPaciello/page-builder-planning/tree/main/_bmad-output/initiative-page-builder/) |
| UX e mockup | [`DESIGN.md`](https://github.com/AlessandroPaciello/page-builder-planning/blob/main/_bmad-output/initiative-page-builder/ux-page-builder-2026-07-26/DESIGN.md) |
| Stack, setup, comandi | [`README.md`](../README.md) di root |

## Documentazione del progetto precedente

La documentazione di `penpot-design-system` (Strapi + JHipster), la codebase precedente, è stata rimossa: non descrive il codice attuale. Resta nella storia git, al commit `cf42ce1` (cartella `docs/legacy/`); per esempio `git show cf42ce1:docs/legacy/data-models-pagebuilder.md`. Serve solo per capire come si comportava il sistema sostituito, mai come grounding per story o decisioni tecniche.
