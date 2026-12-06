---
id: 2
type: bug
title: "La regola sul comportamento dice che Badge e ShopCard non esistono"
parent: none
covers: []
after: []
assignee: ""
refined: false
hitl: false
risk: low
severity: P3
---

# La regola sul comportamento dice che Badge e ShopCard non esistono

## Description

`behaviour.md` dice di non estendere il comportamento a componenti assenti e cita «Badge, ShopCard e Carousel sono della 2.31». Badge e ShopCard esistono già nel codice: la parentesi è falsa e rimanda a una story. La regola deve valere senza elencare componenti né story.

## Reproduction

1. Apri `skills/pds/pds-code/references/behaviour.md`, riga 35.
2. Leggi la parentesi sui componenti della 2.31.
3. Elenca `packages/ui/src/domains`: ci sono `badge/` e `shop-card/`.

Attuale: la riga dà i due componenti per assenti. Atteso: la riga vale senza elencare componenti né numeri di story.

## Cause Hypothesis

La parentesi era vera quando la 2.31 era aperta e non è stata tolta alla chiusura. La regola «qui si lavora solo sul componente dato» basta da sola.

## Acceptance Criteria

1. **Il testo dice il vero**
   **Given** `skills/pds/pds-code/references/behaviour.md`
   **When** si legge la regola sull'estensione del comportamento
   **Then** dice di lavorare solo sul componente dato e non cita componenti né numeri di story
2. **Una verifica copre la condizione trovata**
   **Given** i file di `skills/pds/pds-code/references/`
   **When** si cerca un riferimento a una story (per esempio «2.31») accanto a un nome di componente
   **Then** la ricerca non trova nulla sul testo corretto, e trovava la riga 35 sul testo precedente
3. **Oppure: nessuna modifica serve, con prova**
   **Given** la riproduzione
   **When** si esegue sul testo attuale
   **Then** il testo è già corretto, o la segnalazione era errata, con la prova scritta in Notes; questo sostituisce 1 e 2

## References

- parent — none
- spec — skills/pds/pds-code/references/behaviour.md, riga 35
- review — _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md

## Notes

- Finding C4 della review. Dopo la correzione si reinstallano le copie in `.agents/skills` e `.claude/skills` dalla fonte.
