---
id: 46
type: bug
title: "Gli assi di rendering si dichiarano senza modificare pds"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [45]
refined: true
hitl: false
risk: medium
tracker_id: "139"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/139"
severity: P2
tracker_status: backlog
---

# Gli assi di rendering si dichiarano senza modificare pds

## Description

Gli assi di rendering (`open`, `removable`, `checked`, …) sono scritti nel codice della pipeline (`RENDERING_AXES`, `core/rendering.ts:44-54`) e letti da verify, generate e group-variants: un componente nuovo con un asse di rendering richiede di modificare pds, contro il criterio di SPEC R2 «senza codice per componente nella pipeline». Nello spike 2.44 l'asse `linked` della LinkedCard è diventato un asse `option` per questo (P1).

## Requirements

Verify: Un componente nuovo dichiara un asse di rendering senza toccare `packages/scripts`, verify e generate lo trattano come gli assi dichiarati oggi, e i componenti esistenti generano output identico byte per byte.

## Reproduction

Spike 2.44, 2026-12-06: la LinkedCard ha due celle `linked=true|false`, «collegata / nessun ticket», che per la skill è un asse di rendering. Dichiararlo richiede una voce in `RENDERING_AXES`, nel codice di pds. Lo spike l'ha reso un asse `option` (P1).

## Cause Hypothesis

`RENDERING_AXES` è un catalogo per componente scritto nel nucleo della pipeline, senza un punto da cui il progetto consumatore possa dichiararlo.

## Acceptance Criteria

1. **Un asse si dichiara nel pacchetto dei contratti** (R2)
   **Given** un componente con un asse di rendering dichiarato solo nel registro degli assi di rendering di `@app/contracts`
   **When** girano `verify_component`, `generate_component` e `group_variants`
   **Then** l'asse è trattato come oggi: non è un asse estraneo, la cella `base` è la cella di partenza, le altre celle danno classi con il prefisso dell'asse, ed entra nella matrice di `group_variants`
   **And** `packages/scripts` non cambia per aggiungerlo

2. **Nessuna voce di componente nel codice di pds** (R2)
   **Given** `packages/scripts/src`
   **When** si cerca un nome di contratto negli assi di rendering
   **Then** non c'è: le voci dei sei assi di oggi (`multiselect`, `multiselect-trigger`, `multiselect-panel`, `chip`, `option`, `checkbox`) stanno in `@app/contracts`; in pds restano il tipo dell'asse e la lettura del registro

3. **Il registro non muove il fingerprint**
   **Given** il registro in `@app/contracts`
   **When** girano i test di `@app/contracts`
   **Then** il fingerprint e `SCHEMA_VERSION` non cambiano, e un asse di rendering resta senza prop né field

4. **Output identico per i componenti esistenti** (R2)
   **Given** i componenti generati oggi in `packages/ui/src/domains`
   **When** si rigenerano dopo lo spostamento, o girano i test di `generate` e `verify` di `packages/scripts`
   **Then** i file `@generated` sono identici byte per byte e i test passano senza cambiare le attese

5. **La skill nomina il nuovo posto**
   **Given** le reference di `pds-design` che oggi rimandano a `packages/scripts/src/core/rendering.ts`
   **When** si leggono
   **Then** rimandano al registro in `@app/contracts`; le copie in `.agents/skills/` e `.claude/skills/` coincidono con la fonte

## Boundaries

- La LinkedCard resta con `linked` come asse `option`, come deciso nello spike: convertirla è un altro ticket.
- `state` resta l'asse riservato del nucleo, fuori dal registro.
- Fuori: rendere iniettabile il registro come parametro (initiative-design-system 1.7) e configurabile il pacchetto dei contratti (1.5).

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md

## Notes

- Decision: 2026-12-07 — gli assi di rendering si dichiarano in un registro di `@app/contracts`, accanto a `COMPONENT_CONTRACTS`, fuori dal fingerprint (opzione A). Scartati: un campo `rendering` nel contratto (muove il fingerprint, contro la regola A) e i plugin data in Penpot (prefisso e `base` a mano, `verify` senza dichiarazione da confrontare).
- Decision: 2026-12-07 — criteri approvati dall'utente con la scelta A.
- Rischio `medium`: tocca verify, generate e group-variants; un errore cambia l'output generato o blocca componenti esistenti. Check oltre i criteri: rigenerare un componente con un asse di rendering (per esempio Chip) e confrontare i file con `git diff`.
