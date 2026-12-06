---
id: 3
type: bug
title: "bmad-git-flow cita percorsi v6 che non esistono più"
parent: none
covers: []
after: []
assignee: ""
refined: false
hitl: false
risk: low
severity: P2
---

# bmad-git-flow cita percorsi v6 che non esistono più

## Description

`bmad-git-flow` manda l'agente a file che non ci sono: `prd.md`, `architecture.md` ed `epics.md` in `initiative-page-builder/`, e `tickets/{story_key}.md` per i conflitti. `bmad-build` esegue le azioni della skill in automatico, quindi segue percorsi sbagliati. La skill deve indicare i percorsi dell'albero v7.

## Reproduction

1. Apri `skills/git-flow/bmad-git-flow/SKILL.md`, righe 22 (contesto), 213 (checklist della PR) e 244 (tabella dei conflitti).
2. Cerca quei percorsi in `_bmad-output/initiative-page-builder/`: `prd.md`, `architecture.md` e `tickets/{story_key}.md` non esistono.

Attuale: percorsi v6. Atteso: i percorsi v7 — `spec-page-builder/SPEC.md`, `architecture-page-builder-*/` e i plan `tickets/epic-*/tickets/story-*-plan.md`; `epics.md` è in `archive-v6/`.

## Cause Hypothesis

La skill è stata aggiornata alla migrazione v6→v7 solo in parte (il banner in testa lo ammette) e questi tre punti sono rimasti al formato v6.

## Acceptance Criteria

1. **I percorsi esistono**
   **Given** `skills/git-flow/bmad-git-flow/SKILL.md`
   **When** si controlla ogni percorso sotto `_bmad-output/initiative-page-builder/` citato nel testo
   **Then** ognuno esiste nell'albero attuale, oppure è un modello con un segnaposto dichiarato (per esempio `epic-*`)
2. **Una verifica copre la condizione trovata**
   **Given** il testo della skill
   **When** si cercano i nomi `prd.md`, `epics.md`, `architecture.md` in `initiative-page-builder/` e `tickets/{story_key}.md`
   **Then** la ricerca non trova nulla sul testo corretto, e trovava le righe 22, 213 e 244 sul testo precedente
3. **Oppure: nessuna modifica serve, con prova**
   **Given** la riproduzione
   **When** si esegue sul testo attuale
   **Then** i percorsi sono già corretti, o la segnalazione era errata, con la prova scritta in Notes; questo sostituisce 1 e 2

## References

- parent — none
- spec — skills/git-flow/bmad-git-flow/SKILL.md, righe 22, 213, 244
- spec — AGENTS.md, sezione «Known pitfalls»
- review — _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md

## Notes

- Finding G2 della review. Il banner «meccanica in parte superata» (G1) si toglie solo dopo questo ticket e il 4: non è incluso qui.
- Stesso file del ticket 4: possono andare in una sola PR.
