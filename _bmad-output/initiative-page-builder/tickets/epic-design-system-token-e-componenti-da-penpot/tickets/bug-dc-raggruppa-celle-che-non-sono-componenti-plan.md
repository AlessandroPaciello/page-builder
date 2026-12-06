---
title: 'DC rende componente ogni cella, con la verifica del nome, prima di group_variants'
type: 'bugfix'
ticket: '42'
created: '2026-12-06'
status: 'built'
baseline_revision: 'b4f670386f5088a669c26973427eda56891c8dfc'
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

**Problem:** La sezione Disegno della reference DC di `pds-design` costruisce le celle come board e non dice di renderle componenti: `group_variants` legge solo i componenti della library e non le trova. Inoltre `createComponent` può rinominare l'istanza principale leggendo il `/` come percorso (`StatusPill / StatusPill / status=…`, P14 dello spike 2.44).

**Approach:** Solo testo della skill. In `draw-component.md` (Disegno, passi 3 e 6) ogni cella, anche quella unica senza assi, diventa componente nella chiamata che la costruisce; la verifica separata controlla componente principale e nome esatto, e rinomina e rilegge se Penpot l'ha cambiato; il passo 6 dice che `group_variants` legge solo componenti della library. In `kit-wrappers.md` («Limiti da ricordare») una riga su `createComponent` e il `/` come percorso. La fonte è `skills/pds/pds-design/`, la copia `.agents/skills/pds-design/` resta identica. Poi la prova dal vivo (criterio 4 del ticket) su un file Penpot duplicato, con una persona.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [ ] `skills/pds/pds-design/references/draw-component.md` -- Disegno passo 3 (passaggio a componente + verifica e correzione del nome) e passo 6 (`group_variants` legge solo componenti della library; vale anche per la cella senza assi) -- criteri 1–3 del ticket
- [ ] `skills/pds/pds-design/references/kit-wrappers.md` -- riga in «Limiti da ricordare» su `createComponent` -- criterio 3
- [ ] `.agents/skills/pds-design/references/` -- copia identica dei due file dalla fonte -- criterio 3 (`.claude/` non si tocca: Open question del ticket)
- [ ] Prova dal vivo (persona in Penpot): file duplicato, un componente con due celle e uno senza assi, seguendo solo la reference; esiti nelle Implementation Notes -- criterio 4

**Acceptance Criteria:** quelli del ticket `bug-dc-raggruppa-celle-che-non-sono-componenti.md` (1–5).

## Implementation Notes

Route oneshot: due file di testo della skill più la copia, poche decine di righe, nessun codice. La procedura «Aggiungere un asse» non cambia (Boundaries del ticket).

- 2026-12-06: `draw-component.md` passo 3 (paragrafo «Ogni cella diventa componente…»: `createComponent` nella chiamata di costruzione, verifica separata che ritrova la cella per id, nome esatto, rinomina e rilettura) e passo 6 (definizione di «senza celle» come componente principale; `group_variants` legge solo componenti della library, con i due messaggi possibili). `kit-wrappers.md`: riga su `createComponent` in «Limiti da ricordare». Copia in `.agents/skills/pds-design/` identica; `.claude/` non toccata (Open question del ticket).
- Sorpresa dal codice (review): una cella col nome raddoppiato non è «non trovata»: `readVariantCells` la trova per l'etichetta prima del primo `/`, e `parseCellName` la rifiuta con «dopo "/" c'è più di un livello». La Note P14 del ticket («va rinominata perché `group_variants` la trovi») è imprecisa sul messaggio, non sulla regola.
- Criterio 4 (prova dal vivo), 2026-12-06, Penpot 2.18.3, file «Prova 2.42» (copia di «Desgign system Bmad UI», usa e getta), contratti di `develop` (`shop-card@1` asse `size`; `input@1` senza assi), seguendo solo la reference aggiornata:
  - celle costruite una per chiamata, `createComponent` nella stessa chiamata, verifica separata per id: `ShopCard / size=default` (11 + 4 + 3 token), `ShopCard / size=sm` (11 + 4 + 3), `Input` (10 + 3); tutte istanza principale, nome invariato (Penpot ha registrato path `ShopCard` + nome `size=…`, senza raddoppio: P14 non si è ripetuto, conferma che non è costante);
  - `group_variants { "component": "ShopCard" }` → `raggruppato`, componente `shop-card`, container `ShopCard`, asse `size`, 2 varianti, al primo tentativo; rilettura: un componente per container, `variantError` nullo, token intatti;
  - `group_variants { "component": "Input" }` → `singolo`, nessuna scrittura, al primo tentativo.

## Review Triage Log

Quick review, 4 finding, tutti veri e corretti (patch):
- medium — passo 6: il nome cambiato non dà «componente non esiste» ma il rifiuto «più di un livello» (`penpot/group-variants.ts:130-136`, `core/group-variants.ts:124`). Testo corretto con i due messaggi.
- medium (stessa causa) — riga di `kit-wrappers.md`: «non si trova» → «si trova ma è rifiutata».
- low — passo 6, «componente senza celle» definito come board: ora «componente principale», coerente con il passo 3.
- low — passo 3: la verifica separata non diceva come ritrovare la cella rinominata; ora per id della board restituito dalla costruzione.

## Verification

**Commands:**
- `diff -r skills/pds/pds-design .agents/skills/pds-design` -- expected: nessuna differenza

**Manual checks (if no CLI):**
- Prova dal vivo: `group_variants` risponde `raggruppato` (due celle) e `singolo` (cella senza assi) al primo tentativo; nomi delle celle verificati dopo `createComponent`.
