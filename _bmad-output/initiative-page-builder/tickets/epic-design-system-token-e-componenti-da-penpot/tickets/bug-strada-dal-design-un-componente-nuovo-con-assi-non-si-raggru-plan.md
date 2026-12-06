---
title: 'group_variants raggruppa senza contratto, dai nomi delle celle'
type: 'bugfix'
ticket: '45'
created: '2026-12-06'
status: 'built'
baseline_revision: 'c17fc5d03c24b3ccd6029d7354c4d8dd6a9487d0'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Su un catalogo senza il contratto del componente, `group_variants` rifiuta («nessun contratto…») perché matrice, assi e valori vengono solo dal contratto; CD vuole un container già raggruppato: la strada dal design si ferma per ogni componente con assi (P10 dello spike 2.44).

**Approach:** Senza contratto che risponda al nome, `planGroupVariants` ricava assi e valori dai nomi delle celle e raggruppa; con un contratto il comportamento non cambia. La skill `pds-design` e la descrizione dello strumento dicono che il default si sceglie dopo, in CD.

## Boundaries & Constraints

**Always:** con un contratto matrice, controlli ed esiti restano quelli di oggi e i test esistenti passano senza modifiche; senza contratto un set sbagliato è un rifiuto che nomina la cella e non scrive; l'ordine di proprietà e valori è quello dei nomi (ordine diverso fra celle non è un rifiuto); `component` è il kebab del nome delle celle, `container` il nome del layer; la copia installata `.agents/skills/pds-design/` (e `.claude/skills/pds-design/`) coincide con la fonte `skills/pds/pds-design/`.

**Never:** non aggregare le celle in `describe_component` (Decision dell'epica 2026-11-01); non scrivere plugin data né token da `group_variants`; non toccare gli assi di rendering (2.46) né il ricaricamento dei contratti (2.43); niente cella di partenza né default d'asse senza contratto (lo chiede CD).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Set senza contratto | ≥2 celle `StatusPill / status=<v>` coerenti, nessun contratto | `raggruppato`, container `StatusPill`, `component` `status-pill`, assi dai nomi, `notDrawn` per le combinazioni dei valori visti non disegnate | Nessun errore |
| Cella sola senza `/` | una cella `Badge`, nessun contratto | `singolo`, nessuna scrittura | Nessun errore |
| Set sbagliato | proprietà mancante o in più, stessi valori, cella sola con proprietà, `state` sconosciuto, nomi diversi | rifiuto che nomina cella e problema | Nessuna scrittura |
| Con contratto | contratto che risponde al nome | identico a oggi | Test esistenti verdi |

</frozen-after-approval>

## Code Map

- `packages/scripts/src/core/group-variants.ts` -- `resolveContract` (lancia senza contratto) e `planGroupVariants`: qui nasce il ramo senza contratto; riusare `readCell`, `parseCellName`, `cellName`, `STATE_AXIS`/`STATE_VALUES`, la validazione di duplicati; `variantAxes` e `matrixCombinations` restano per il ramo con contratto.
- `packages/scripts/tests/core/group-variants.test.ts` e `tests/fixtures/components.ts` -- `variantReading`, `variantCell`; il test «contratto sconosciuto → elenca i contratti» (riga ~144) cambia esito e va riscritto.
- `packages/scripts/src/server/tools.ts` (`group_variants`, ~riga 71) e `tests/server/server.test.ts` -- descrizione dello strumento e prove sul server.
- `skills/pds/pds-design/references/draw-component.md` (passo 2 «Libero», passo 6), `kit-wrappers.md` («Il raggruppamento è una chiamata»), `contract-from-design.md` -- testo da allineare; copie in `.agents/skills/pds-design/` e `.claude/skills/pds-design/`.
- `src/penpot/group-variants.ts` -- adattatore Penpot: non cambia (riceve il piano dal nucleo); non toccare.

## Tasks & Acceptance

**Execution:**
- [x] `packages/scripts/src/core/group-variants.ts` -- senza contratto, assi e valori dai nomi (prima cella = ordine delle proprietà; tutte le celle con le stesse proprietà; `state` solo se presente); stessi rifiuti del ramo con contratto tranne valori fuori contratto e cella di partenza; una cella sola con `/` rifiuta, senza `/` è `singolo` -- criteri 1–3
- [x] `packages/scripts/tests/core/group-variants.test.ts` -- un test rosso oggi per il set senza contratto, uno per ogni rifiuto del criterio 2, uno per `singolo`; riscrivere il test del contratto sconosciuto -- criterio 7
- [x] `packages/scripts/src/server/tools.ts` -- descrizione: senza contratto la matrice viene dai nomi -- criterio 6
- [x] `skills/pds/pds-design/references/*.md` e le due copie installate -- la regola nei passi 2 e 6, in `kit-wrappers.md`, e correzione di «la matrice attesa viene dal contratto» -- criterio 6
- [ ] Prova dal vivo (persona): file Penpot duplicato, DC → `group_variants` → CD sulla riproduzione StatusPill, esiti nel plan -- criterio 5

**Acceptance Criteria:**
- Given celle `Comp / asse=valore` coerenti e nessun contratto, when `group_variants`, then `raggruppato` come da criterio 1 del ticket.
- Given i difetti del criterio 2, when `group_variants`, then rifiuto che nomina la cella, nessuna scrittura.
- Given un contratto che risponde al nome, when `group_variants`, then identico a oggi.
- Given la suite di `packages/scripts`, when gira, then verde, con i nuovi test rossi sul codice di oggi.

## Implementation Notes

- Ramo `planFromNames` in `core/group-variants.ts`; `resolveContract` ora restituisce `undefined` senza contratto, ma lancia se il contratto esiste con un'altra versione (`chip@9`).
- Aggiornato anche `tests/server/server.test.ts` (il vecchio esito «nessun contratto» non vale più) e il README di `packages/scripts`.
- Il test di `singolo` usa `Tag`, non `Badge`: `Badge` ha un contratto e non passerebbe dal ramo nuovo.
- Criterio 5 (prova dal vivo in Penpot, hitl): NON eseguito. Resta a una persona; il ticket non si chiude finché non c'è.

## Plan Change Log

## Review Triage Log

Review `quick`, 1 passata.
- medium, patch — `chip@9` cadeva nel ramo senza contratto invece di essere rifiutato: verificato in `contractOf` (`verify.ts:151`); corretto in `resolveContract` + test.
- low, patch — commento di testata di `group-variants.ts` non citava il ramo senza contratto: aggiornato.
- low, patch — bullet del passo 6 di `draw-component.md` contraddiceva il paragrafo sopra (valore fuori contratto/cella di partenza solo con contratto), segnaposto `<contratto>`: corretti nelle tre copie.
- low, patch — README di `packages/scripts` non citava la strada senza contratto: aggiornato.
- low, rifiutato — `planFromNames` duplica la validazione: fix = refactor, non una correzione diretta; si rivede se i due rami divergono.
- low, rifiutato — test dei rifiuti accorpati in un ciclo: copre ogni caso; nessuno nasconde un altro se passa.
- low, rifiutato — manca un test lato server che raggruppi davvero senza contratto: l'adattatore non cambia e riceve il piano dal nucleo.
- false — l'ordine delle celle senza cella di partenza: l'adattatore crea il container dalla lista (`list[0]`) e imposta le proprietà per cella; nessuna dipendenza da una cella di partenza.
- false — task `[ ]`, sezioni vuote del plan: erano lo stato a metà lavoro, ora aggiornate.

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts test` -- expected: verde, con i nuovi test
- `pnpm check-types && pnpm lint` -- expected: verde
- `for d in .agents .claude; do diff -r skills/pds/pds-design $d/skills/pds-design; done` -- expected: nessuna differenza

**Manual checks (persona):**
- File Penpot duplicato, riproduzione StatusPill: dopo il riavvio del server (2.43), `group_variants` sullo stesso nome risponde `già raggruppato` e `verify_component` dà solo «manca il contratto».
