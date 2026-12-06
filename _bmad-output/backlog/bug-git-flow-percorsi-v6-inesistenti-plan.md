---
title: 'bmad-git-flow cita percorsi v6 che non esistono più'
type: 'bugfix'
ticket: 'bug-git-flow-percorsi-v6-inesistenti'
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

**Problem:** `skills/git-flow/bmad-git-flow/SKILL.md` cita `prd.md`, `architecture.md`, `epics.md` e `tickets/{story_key}.md` sotto `initiative-page-builder/`: nell'albero v7 non esistono. `bmad-build` esegue le azioni della skill in automatico.

**Approach:** Sostituire i riferimenti con i percorsi v7 (`spec-page-builder/SPEC.md`, `architecture-page-builder-*/`, `tickets/epic-*/tickets/story-*-plan.md`; `epics.md` è in `archive-v6/`). Il banner G1 e la tabella di G3 non rientrano qui.

</frozen-after-approval>

## Implementation Notes

Correzione di sole righe di testo in un file: oneshot. Si corregge la fonte `skills/`; `.agents/skills` è una copia identica e si reinstalla dopo.

## Verification

**Commands:**
- `grep -nE 'prd\.md|epics\.md|architecture\.md|story_key}\.md' skills/git-flow/bmad-git-flow/SKILL.md` -- expected: nessun risultato su un percorso di `initiative-page-builder/`

## Review Triage Log

- low: la cella della riga 243 diceva «architettura» in un file in inglese — corretto in «architecture».
