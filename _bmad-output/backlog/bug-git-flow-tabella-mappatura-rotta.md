---
id: 4
type: bug
title: "La tabella dei percorsi di bmad-git-flow è spezzata e manca la mappatura delle story"
parent: none
covers: []
after: []
assignee: ""
refined: false
hitl: false
risk: low
severity: P2
---

# La tabella dei percorsi di bmad-git-flow è spezzata e manca la mappatura delle story

## Description

Nella tabella «Path mapping» una cella contiene un `|` e rompe la riga: la mappatura delle story (`.bmad/stories/...`) non compare. Chi legge la skill non trova dove stanno oggi le story e i loro plan.

## Reproduction

1. Apri `skills/git-flow/bmad-git-flow/SKILL.md`, riga 23.
2. La cella `.bmad/stories/active | completed` contiene un `|` non escapato.
3. Visualizza il markdown: la riga ha una colonna in più e «Real path here» non dice dove stanno le story.

Attuale: riga rotta, mappatura mancante. Atteso: una riga con tutte le celle che indica dove stanno le story e i loro plan (`tickets/epic-*/tickets/`, con `status` nel frontmatter del plan).

## Cause Hypothesis

Il `|` fa parte del nome della cartella nel playbook (`active | completed`) ed è stato copiato senza escape né sostituzione.

## Acceptance Criteria

1. **La tabella si legge**
   **Given** `skills/git-flow/bmad-git-flow/SKILL.md`
   **When** si visualizza la tabella «Path mapping»
   **Then** ogni riga ha lo stesso numero di colonne e una riga indica dove stanno le story e i loro plan
2. **Una verifica copre la condizione trovata**
   **Given** la tabella
   **When** si conta il numero di colonne di ogni riga con un controllo sul markdown
   **Then** il conteggio è uguale per tutte le righe sul testo corretto, e la riga 23 aveva una colonna in più sul testo precedente
3. **Oppure: nessuna modifica serve, con prova**
   **Given** la riproduzione
   **When** si esegue sul testo attuale
   **Then** la tabella è già corretta, o la segnalazione era errata, con la prova scritta in Notes; questo sostituisce 1 e 2

## References

- parent — none
- spec — skills/git-flow/bmad-git-flow/SKILL.md, riga 23
- review — _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md

## Notes

- Finding G3 della review. Stesso file del ticket 3: possono andare in una sola PR.
