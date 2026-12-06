---
id: 1
type: bug
title: "La regola sul fingerprint cita una SCHEMA_VERSION che non è più vera"
parent: none
covers: []
after: []
assignee: ""
refined: false
hitl: false
risk: low
severity: P2
---

# La regola sul fingerprint cita una SCHEMA_VERSION che non è più vera

## Description

`contract-rules.md` dice che una voce di una `SCHEMA_VERSION` mai rilasciata («è il caso della 6 in questo branch») si riscrive. Oggi la versione è la 10: chi segue la skill può riscrivere una voce del fingerprint già rilasciata. La regola deve potersi verificare senza un numero scritto nel testo.

## Reproduction

1. Apri `skills/pds/pds-design/references/contract-rules.md`, riga 51.
2. Leggi «(è il caso della 6 in questo branch)».
3. Apri `packages/contracts/src/schema-version.ts`: `SCHEMA_VERSION = 10`.

Attuale: la riga indica la 6 come versione non rilasciata. Atteso: la riga non cita un numero e dice come stabilire se una versione è stata rilasciata.

## Cause Hypothesis

La parentesi era vera quando la 6 era la versione in lavorazione e non è stata aggiornata. Lo stesso difetto è nell'esempio «`SCHEMA_VERSION` 6 → 7» di `contract-new.md:27`.

## Acceptance Criteria

1. **Il testo dice il vero**
   **Given** `skills/pds/pds-design/references/`
   **When** si legge la regola sulle voci del fingerprint
   **Then** non cita nessun numero di `SCHEMA_VERSION` e dice come verificare che una versione sia stata rilasciata (per esempio dai tag o dai merge su `main`, oppure chiedendo)
2. **Una verifica copre la condizione trovata**
   **Given** i file di `skills/pds/pds-design/references/`
   **When** si cerca un numero di versione scritto come fatto (per esempio con un `grep` su «SCHEMA_VERSION» seguito da un numero)
   **Then** la ricerca non trova nessun numero sul testo corretto, e lo trovava sul testo precedente
3. **Oppure: nessuna modifica serve, con prova**
   **Given** la riproduzione
   **When** si esegue sul testo attuale
   **Then** il testo è già corretto, o la segnalazione era errata, con la prova scritta in Notes; questo sostituisce 1 e 2

## References

- parent — none
- spec — skills/pds/pds-design/references/contract-rules.md, riga 51
- spec — skills/pds/pds-design/references/contract-new.md, riga 27 (esempio datato)
- review — _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md

## Notes

- Finding D1 (e D6) della review. Dopo la correzione si reinstallano le copie in `.agents/skills` e `.claude/skills` dalla fonte.
