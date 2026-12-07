---
title: 'La pipeline pds segue ports & adapters'
type: 'refactor'
ticket: '12'
created: '2026-12-07'
status: 'built'
baseline_revision: 'e7397cd3f79d3d096c9daaf07f6048e85153b1b9'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** In `pds/packages/scripts` regole e accessi esterni sono mescolati: i casi d'uso vivono dentro `server.ts` con letture dal disco, le regole del tema stanno in `shared/`, e nessun controllo impedisce a una regola di importare disco, rete o SDK MCP.

**Approach:** Riordinare `src/` in `core/` (regole pure, tema compreso), `app/` (un caso d'uso per strumento e le interfacce verso Penpot, progetto e contratti), `adapters/{penpot,project,mcp}/` e `main.ts`; il controllo dei confini fa rispettare la forma.

## Boundaries & Constraints

**Always:** Il comportamento degli otto strumenti non cambia: nomi, descrizioni, schemi, messaggi d'errore, ordine delle operazioni (configurazione e contratti prima di Penpot) e byte dei file scritti. Spostamenti con `git mv`. I test esistenti restano, adattati solo in percorsi e costruzione del server.

**Never:** Spezzare `core/verify.ts`; strati in stile Clean Architecture, DDD, container di dependency injection, più pacchetti; job di isolamento in copia (1.10); testo delle skill `pds-*` (epica 3); modificare `packages/contracts`.

</frozen-after-approval>

## Code Map

Percorsi sotto `pds/packages/scripts/`.

- `src/server/server.ts` -- `createPdsServer({penpot, root, contracts?, sections?, renderingAxes?, generate?})`: gli handler sono i casi d'uso da estrarre (con `coreContext`, `existing`, `registriesOf`, lettura del `theme.css` di Tailwind); `PenpotAdapter` è già la porta Penpot. In `adapters/mcp` restano registrazione, `ok`/`fail`/`guarded`.
- `src/server/config.ts` -- schema zod e messaggi sono regole (usati anche da `tools.ts`); `readPackageJson` è disco.
- `src/server/generated-files.ts` -- regola (marker, hash, versione, comando di rigenerazione) più scansione del disco: da dividere.
- `src/server/{contracts,write-changes,write-theme}.ts` -- adattatori del progetto, interi.
- `src/server/{dirs,tools,main}.ts` -- `dirs` è puro; `tools` è MCP; `main` è la composizione.
- `src/shared/{theme-generator,extract-theme,tokens-from-css}.ts` -- puri (solo `node:crypto`); `naming.ts` è un re-export inutilizzato; `paths.ts` usa `import.meta`, è del progetto.
- `src/shared/*.test.ts`, `src/penpot/mcp-client.test.ts` -- usano disco e vitest: escono da `src/`.
- `scripts/check-boundaries.mjs` (+ `.d.mts`, `tests/check-boundaries.test.ts`) -- regole `core`, `penpot`, `server`, `v3`; la meccanica (parser TS, backstop) si riusa.
- `tests/{paths,pipeline-boundary,no-legacy-consumers}.test.ts`, `tests/server/*`, `tests/penpot/*`, `collaudo/collaudo.live.test.ts` -- importano o nominano i percorsi vecchi.
- `package.json` -- script `pds` (usato da `scripts/mcp-pds.sh` alla root) e `gates`.

## Tasks & Acceptance

**Execution:**
- [x] `src/core/` -- portare `theme-generator`, `extract-theme`, `tokens-from-css`, `dirs`, schema e validazione di `PdsConfig`, regola dei file `@generated`; esportare dal barrel; eliminare `shared/` -- tutte le regole pure insieme
- [x] `src/app/` -- `ports.ts` (Penpot, progetto, contratti) e un file per ciascuno degli otto strumenti, che dipende solo da porte e `core` -- casi d'uso provabili senza disco né MCP
- [x] `src/adapters/penpot/` -- spostare `src/penpot/` ed esporre l'implementazione della porta
- [x] `src/adapters/project/` -- lettura della configurazione, caricamento dei contratti, scansione, scritture confinate, `paths.ts`, `theme.css` di Tailwind; implementa le porte progetto e contratti
- [x] `src/adapters/mcp/` -- `server.ts` riceve le porte (e il seam `generate`) e collega ogni strumento al caso d'uso; `tools.ts`
- [x] `src/main.ts`, `package.json` -- unica composizione; script `pds` e `gates` sui percorsi nuovi
- [x] `scripts/check-boundaries.mjs` -- regole: `core` e `app` puri (`app` importa anche `core`); un adattatore non importa un altro adattatore; client MCP solo in `adapters/penpot`; caso rosso e verde per ognuna in `tests/check-boundaries.test.ts`
- [x] `tests/app/*.test.ts`, `tests/fixtures/memory-ports.ts` -- un test per strumento con sostituti in memoria, compresi gli errori (configurazione o contratti errati → Penpot non letto; blocco o domanda → niente scritto)
- [x] `tests/`, `collaudo/` -- ricollocare a specchio di `src/` e aggiornare i percorsi
- [x] `README.md` del pacchetto, README di `penpot` e `server` (spostati con l'adattatore), `README.md` alla root, commento in `pds/packages/ui/src/styles/fonts.test.ts` -- percorsi e confini nuovi

**Acceptance Criteria:**
- Given un file di `core/` o `app/` che importa (anche solo un tipo) da `adapters/`, da `node:fs`, da un modulo di rete o dall'SDK MCP, o che usa `process` o `fetch`, when gira `pnpm --dir pds lint`, then è rosso e nomina file e regola
- Given i test in `tests/app/`, when girano, then ogni nome in `TOOL_NAMES` ha un caso d'uso provato senza disco, rete né server MCP
- Given il server avviato con `scripts/mcp-pds.sh`, when si chiamano `tools/list` e `read_config`, then rispondono gli stessi otto strumenti con la root del repo
- Given il checkout, when si eseguono build, test, lint e check-types dalla root e in `pds/`, then sono verdi

## Implementation Notes

- Aggiunti oltre ai task: `core/context.ts` (l'ex `coreContext`), `adapters/{penpot,project}/adapter.ts` (implementazioni delle porte), `adapters/project/tailwind.ts`.
- I seam `contracts`/`sections`/`renderingAxes` di `createPdsServer` non esistono più: i test passano una porta contratti.
- La regola `adapters` ammette da un adattatore solo se stesso, `app` e `core` (quindi neanche `main`, che li riesporterebbe).
- Le skill `pds-*` nominano ancora i percorsi vecchi (`src/penpot/…`, `tests/server/generated-files.test.ts`): fuori scope, epica 3.

## Plan Change Log

## Review Triage Log

Giro 1 (quick): high 0, medium 1, low 2, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---------|----------|-------|----------|
| Il gate non vede `process`/`fetch` dopo uno spread | medium | patch | il lookbehind `(?<![.\w$])` scartava `...process.env`: contro il primo criterio; corretto con caso rosso per `core` e `app` |
| `node:path/posix` e `win32` non sono pure funzioni su stringhe | low | patch | `resolve` e `relative` leggono la cartella corrente; oggi non usati: corretto il testo di gate e README, logica invariata |
| `paths.ts` nomina ancora `tests/paths.test.ts` | low | patch | il file è in `tests/adapters/project/` |

## Design Notes

`core` e `app` ammettono `zod`, `node:crypto`, `node:path/posix` e `node:path/win32` (funzioni su stringhe, senza `cwd`): così `normalizeDir` e la validazione dei percorsi si spostano senza riscriverle. `node:path` resta vietato.

La porta progetto espone operazioni di dominio (leggi configurazione, file del componente, componenti generati, scrivi `Change`, scrivi tema), non un filesystem generico: i controlli su path e symlink restano nell'adattatore, con i loro test su disco.

## Verification

**Commands:**
- `pnpm --dir pds check-types && pnpm --dir pds lint && pnpm --dir pds test && pnpm --dir pds build` -- expected: verde
- `pnpm check-types && pnpm lint && pnpm test && pnpm build` (con `SKIP_ENV_VALIDATION=1`) -- expected: verde
- `git status --short pds/packages/ui/src/domains pds/packages/tokens` -- expected: nessun file generato modificato
