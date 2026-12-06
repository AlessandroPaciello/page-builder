---
title: 'La tabella dei percorsi di bmad-git-flow è spezzata e manca la mappatura delle story'
type: 'bugfix'
ticket: 'bug-git-flow-tabella-mappatura-rotta'
created: '2026-12-06'
status: 'built'
baseline_revision: 'af1e2d2ec7e48d93cef45f989be361705bc4e596'
route: 'oneshot'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** La riga della tabella «Path mapping» con `.bmad/stories/active | completed` contiene un `|` nella cella: la riga ha una colonna in più e la mappatura delle story non compare.

**Approach:** Riscrivere la cella senza `|` (`{active,completed}`) e farla puntare a `tickets/epic-*/tickets/`, dove stanno i plan con `status` nel frontmatter.

</frozen-after-approval>

## Implementation Notes

Una riga in un file, nello stesso branch del ticket dei percorsi v6 (stesso file). La riga ha ora tre `|`, come le altre.

## Verification

**Commands:**
- `awk 'NR>=20&&NR<=26{print gsub(/\|/,"|")}' skills/git-flow/bmad-git-flow/SKILL.md` -- expected: lo stesso numero (3) per ogni riga

## Review Triage Log

- low: la cella della riga 243 diceva «architettura» in un file in inglese — corretto in «architecture».
