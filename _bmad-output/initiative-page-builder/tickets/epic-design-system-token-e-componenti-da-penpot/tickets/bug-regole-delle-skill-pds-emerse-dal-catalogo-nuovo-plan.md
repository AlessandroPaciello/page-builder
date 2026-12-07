---
title: 'Regole delle skill pds emerse dal catalogo nuovo'
type: 'bugfix'
ticket: '54'
created: '2026-12-07'
status: 'built'
baseline_revision: 'c17fc5d03c24b3ccd6029d7354c4d8dd6a9487d0'
route: 'oneshot'
route_source: 'auto'
risk: 'low'
review: 'none'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Le reference di `pds-design` e `pds-code` non dicono regole emerse dallo spike 2.44 sul catalogo vuoto (P16, P8, P20, P31, P34, P12, P37), o le dicono in modo contraddittorio.

**Approach:** Solo testo nella fonte `skills/pds/`, poi copia identica in `.agents/skills/` e `.claude/skills/`; i criteri 1–8 del ticket sono la specifica.

</frozen-after-approval>

## Implementation Notes

Oneshot: solo testo in 7 file della fonte (più copie), meno di 100 righe.

## Verification

**Commands:**
- `for d in .agents .claude; do diff -r skills/pds/pds-design $d/skills/pds-design; diff -r skills/pds/pds-code $d/skills/pds-code; done` -- expected: nessuna differenza
- `grep -rn "questo branch" skills/pds` -- expected: nessun risultato

- P4 già corretto dalla #153: `grep "questo branch" skills/pds` vuoto.
- P16: passi 3 e 4 di `contract-rules.md` ora danno la stessa regola (versione non rilasciata: non si alza, la voce si riscrive).
- Nessuna review a subagente: solo testo, rischio low; copie verificate con `diff -r`.
