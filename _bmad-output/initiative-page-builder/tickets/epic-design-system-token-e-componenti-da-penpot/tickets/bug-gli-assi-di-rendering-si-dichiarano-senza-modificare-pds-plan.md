---
title: 'Gli assi di rendering si dichiarano in @app/contracts, non in pds'
type: 'bugfix'
ticket: '46'
created: '2026-12-07'
status: 'built'
baseline_revision: '04dc64bbd6ae7d13d4a6a0df1c7616639d75bbad'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/bug-gli-assi-di-rendering-si-dichiarano-senza-modificare-pds.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `RENDERING_AXES` (`packages/scripts/src/core/rendering.ts`) è un catalogo per componente scritto nel codice di pds: un componente nuovo con un asse di rendering obbliga a modificare pds (P1 dello spike 2.44).

**Approach:** Le voci degli assi di rendering passano in un registro di `@app/contracts`, accanto a `COMPONENT_CONTRACTS`, fuori dal fingerprint; pds tiene il tipo e le funzioni (`renderingAxesOf`, `renderingPrefix`) e legge il registro da lì. Output generato identico. I criteri 1–5 del ticket (in `context`) sono la specifica.

## Boundaries & Constraints

**Always:** fingerprint e `SCHEMA_VERSION` invariati; file `@generated` identici byte per byte; test esistenti di verify/generate/group-variants verdi senza cambiare le attese (cambiano solo gli import); `state` resta l'asse riservato del nucleo; copie `.agents/skills/` e `.claude/skills/` uguali a `skills/pds/`.

**Never:** campo `rendering` dentro il contratto; plugin data Penpot; convertire `linked` della LinkedCard; rendere il registro un parametro iniettabile (initiative-design-system 1.7).

</frozen-after-approval>

## Code Map

- `packages/scripts/src/core/rendering.ts` -- oggi: tipo `RenderingAxis`, `RENDERING_AXES` (6 voci), `renderingAxesOf`, `renderingPrefix`. Resta con tipo (o re-export) e funzioni; le voci se ne vanno.
- `packages/contracts/src/` -- nuovo modulo (es. `rendering.ts`) con il tipo `RenderingAxis` e il registro `RENDERING_AXES`; export da `index.ts`. Non deve entrare in `fingerprintPayload` (`fingerprint.ts`) né in `registry.ts`'s `COMPONENT_CONTRACTS`. Nessun import da `packages/scripts` (il pacchetto contratti è una foglia). `components/multiselect-panel.ts` cita `rendering.ts` in un commento: aggiornarlo.
- Consumatori: `core/verify.ts` (337, 514, 555, 745), `core/generate.ts:395`, `core/group-variants.ts:84` usano `renderingAxesOf`: non dovrebbero cambiare se la funzione resta.
- Test: `tests/fixtures/components.ts`, `tests/core/registry-tailwind.test.ts`, `tests/core/verify.test.ts` importano `RENDERING_AXES`: aggiornare solo l'import.
- `packages/scripts/README.md` e `skills/pds/pds-design/references/{contract-rules,contract-from-design,structure-diff,draw-component}.md` citano `rendering.ts`: rimandare al registro in `@app/contracts` e copiare nelle due cartelle installate.

## Tasks & Acceptance

**Execution:**
- [x] `packages/contracts/src/rendering.ts` + `index.ts` -- registro e tipo, export -- criteri 1, 3
- [x] `packages/scripts/src/core/rendering.ts` -- legge il registro da `@app/contracts`, niente voci -- criterio 2
- [x] test di `packages/scripts` -- import aggiornati; un test che un asse aggiunto al registro passato/letto vale in `renderingAxesOf` senza toccare `packages/scripts/src` -- criterio 1
- [x] test di `@app/contracts` -- il fingerprint e `SCHEMA_VERSION` invariati (i test esistenti lo provano) -- criterio 3
- [x] README e skill (fonte + copie) -- criterio 5

**Acceptance Criteria:**
- Given il registro in `@app/contracts`, when girano i test di tutto il repo, then verdi senza cambiare attese.
- Given `grep -rn "multiselect-trigger\|removable" packages/scripts/src/core/rendering.ts`, then nessuna voce.

## Implementation Notes

- Registro in `packages/contracts/src/rendering.ts` (tipo + 6 voci identiche), export da `index.ts`, fuori da `fingerprintPayload` e `COMPONENT_CONTRACTS`. `packages/scripts/src/core/rendering.ts` legge il registro e riesporta il tipo.
- Test nuovo `tests/core/rendering-registry.test.ts`: con un mock di `@app/contracts` un asse `glow` sul Badge vale in `renderingAxesOf`, verify (non estraneo, classe prefissata) e `variantAxes`, senza toccare `packages/scripts/src`.
- Verifica locale: contracts 150, scripts 631 (+20 saltati), ui 71, api, db, domain, storybook verdi; check-types e lint verdi; `packages/ui/src/domains` e `contracts.fingerprint.json` invariati. `@app/auth` fallisce in locale per `BETTER_AUTH_SECRET` mancante nell'env (pacchetto non toccato dal diff): lo prova la CI.
- Non eseguito il check in più del ticket (rigenerare la Chip da Penpot): l'output identico è provato dai test e dal diff vuoto su `packages/ui/src/domains`.

## Plan Change Log

## Review Triage Log

Review `quick`, 1 passata.
- low, patch — commenti in `verify.ts` (71, 332, 740) e `group-variants.ts` (11) citavano ancora `rendering.ts` come fonte delle voci: rimandano al registro di `@app/contracts`.
- low, patch — `contract-rules.md` diceva «nessun metadato per componente» mentre la voce del registro lo è: aggiunta l'eccezione (la voce si aggiunge con il contratto, in CN o CD, nell'elenco del sì); copie riallineate.
- low, rifiutato — nessun test chiama `generateComponent` con un asse solo nel registro: `generate.ts` usa la stessa `renderingAxesOf` già provata, e le classi prefissate vengono da `analyzeComponent`, coperto dal test nuovo.
- low, rifiutato — `RENDERING_AXES` non è più esportato da `packages/scripts/src/core`: nessun consumatore nel repo.

## Verification

**Commands:**
- `pnpm --filter @app/contracts test && pnpm --filter @penpot-ds/scripts test && pnpm --filter @penpot-ds/ui test` -- expected: verdi, `contracts.fingerprint.json` non modificato
- `pnpm check-types && pnpm lint` -- expected: verde
- `git diff --stat -- packages/ui/src/domains packages/contracts/tests/contracts.fingerprint.json` -- expected: vuoto
- `for d in .agents .claude; do diff -r skills/pds/pds-design $d/skills/pds-design; done` -- expected: nessuna differenza
