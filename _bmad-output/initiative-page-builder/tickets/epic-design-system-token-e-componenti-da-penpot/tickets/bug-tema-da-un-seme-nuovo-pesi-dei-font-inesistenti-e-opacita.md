---
id: 47
type: bug
title: "Tema da un seme nuovo: pesi dei font inesistenti e opacità"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R1]
after: []
refined: false
hitl: false
risk: low
tracker_id: "140"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/140"
tracker_status: backlog
---

# Tema da un seme nuovo: pesi dei font inesistenti e opacità

## Description

`extract_theme` importa in `fonts.css` ogni peso dei token `font-weight.*` per ogni famiglia senza guardare i pesi del pacchetto `@fontsource/*` (`roboto-mono/800.css` non esiste e il CSS non compila, P17); `tokens_from_css` non produce token `opacity` mentre `extract_theme` li scrive, quindi `--opacity-disabled` non fa il giro seme → Penpot → CSS (P19).

## Requirements

Verify: Con una famiglia che non ha un peso del tema, `fonts.css` importa solo i pesi esistenti e lo dice in un avviso; un `--opacity-*` del seme diventa un token in Penpot e torna uguale nel CSS; ogni caso ha il suo test rosso/verde.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
