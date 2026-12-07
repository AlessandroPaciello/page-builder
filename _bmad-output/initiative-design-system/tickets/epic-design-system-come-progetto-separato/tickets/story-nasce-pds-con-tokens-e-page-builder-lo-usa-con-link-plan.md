---
title: 'Nasce pds/ con tokens e page-builder lo usa con link:'
type: 'refactor'
ticket: '2'
created: '2026-12-07'
status: 'built'
baseline_revision: '3af5ee5003a449fb00866bd390a1c54f2dcacae2'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-design-system/tickets/epic-design-system-come-progetto-separato/tickets/story-nasce-pds-con-tokens-e-page-builder-lo-usa-con-link.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Il design system vive nel workspace di page-builder e non può diventare un progetto separato.

**Approach:** Creare `pds/` alla root (workspace pnpm, lockfile, `turbo.json`, catalogo e tsconfig propri), spostarvi `packages/tokens` e usarlo da page-builder con `link:`, verde in locale, CI e Docker. I criteri 1-6 del ticket (in `context`) sono il contratto.

## Boundaries & Constraints

**Always:** nomi `@penpot-ds/*` invariati; `pds/` fuori dai glob della root, senza `catalog:` della root né `@app/config`; asserzioni dei test di `packages/ui` invariate; contenuto di `tokens/src` invariato.

**Never:** spostare `scripts`, `ui/src/domains` o `apps/storybook` (1.9); campo `pds` in `package.json` o percorsi configurabili (1.3, 1.4); `resolve.dedupe` (1.9); aggiornare il testo delle skill `pds-*` (epica 3); `transpilePackages` o modifiche a `next.config.ts`; rinominare il namespace `pagebuilder`.

**Decisione (2026-12-07):** se in `pds/` mancano `node_modules` o il `dist` di tokens, page-builder si ferma con un messaggio chiaro anche su un comando diretto: un controllo `scripts/check-pds.mjs` eseguito dagli script di `ui`, `web` e `storybook`.

</frozen-after-approval>

## Code Map

- `packages/tokens/` -- da spostare intero in `pds/packages/tokens/`; `scripts/check-boundaries.mjs` va con lui. `package.json` usa `@app/config` e `catalog:`; `tsconfig.json` estende `@app/config` (ha già `ignoreDeprecations`). README linka `../scripts/README.md`.
- `packages/config/tsconfig.base.json` -- da copiare come base di `pds/`.
- `packages/ui/package.json` -- unico dipendente (`workspace:*`). Usa `/scales`, `/theme.css`, `/fonts.css` (tutti `src`); i test risolvono il pacchetto con `require.resolve`. Nessuno importa l'export `.` (`dist`).
- `package.json` (root) -- `dev`, `build`, `check-types`, `lint`, `test`; nessun `build-storybook`.
- `turbo.json` -- `web#build` dipende da `lint` e `^check-types`. Nessun `turbo.json` per pacchetto oggi.
- `Dockerfile` -- stage `deps` copia i manifest uno a uno (riga di `packages/tokens`); `builder` chiama `turbo run build --filter=web`. `.dockerignore` va già bene.
- `.github/workflows/ci.yml` -- job `ci`: cache pnpm sul solo lockfile root; Storybook con `pnpm --filter storybook build-storybook`.
- `packages/scripts/src/{shared/paths.ts, server/write-theme.ts, server/generated-files.ts, server/tools.ts, shared/extract-theme.ts}` -- percorso `packages/tokens/src`; `SCANNED_ROOTS` è `["packages","apps"]`.
- `packages/scripts/tests/server/{generated-files,write-theme,server}.test.ts` -- fixture sul vecchio percorso.

## Tasks & Acceptance

**Execution:**
- [x] `pds/packages/tokens/` -- `git mv` puro, in un commit a sé -- rinomine al 100%
- [x] `pds/{package.json,pnpm-workspace.yaml,turbo.json,tsconfig.base.json,pnpm-lock.yaml}` -- progetto a sé: `pnpm@10.33.0`, `allowBuilds: esbuild`, catalogo con `typescript` e `tsup`, task `build`, `check-types`, `lint`, `test`
- [x] `pds/packages/tokens/{package.json,tsconfig.json,README.md}` -- catalogo e base di `pds/`; link README corretto
- [x] `packages/ui/package.json`, `pnpm-lock.yaml` -- `link:../../pds/packages/tokens`
- [x] `package.json` -- script `pds:build` (`pnpm --dir pds install --frozen-lockfile && pnpm --dir pds build`) prima di `dev`, `dev:web`, `build`, `check-types`, `lint`, `test` e del nuovo `build-storybook`
- [x] `scripts/check-pds.mjs`, `package.json` di `ui`, `web`, `storybook` -- il controllo precede `check-types` e `lint` di ui, `build` e `check-types` di web e storybook, `build-storybook`; il messaggio nomina `pnpm pds:build`. Il file entra negli `inputs` qui sotto e nello stage Docker
- [x] `apps/web/turbo.json`, `packages/ui/turbo.json`, `apps/storybook/turbo.json` -- `inputs` su `$TURBO_ROOT$/pds/packages/*/{src/**,dist/**,package.json}` e `pds/pnpm-lock.yaml`, mantenendo quelli esistenti: web `build`/`check-types`, ui `check-types`/`lint`, storybook `build`/`build-storybook`/`check-types`
- [x] `Dockerfile` -- `deps`: manifest e lockfile di `pds/`, secondo install; `builder`: `pnpm pds:build` prima di turbo
- [x] `.github/workflows/ci.yml` -- cache su entrambi i lockfile; `pnpm pds:build` dopo l'install; Storybook con `pnpm build-storybook`
- [x] `packages/scripts/src/…` (file in Code Map) e `README.md` del pacchetto -- `pds/packages/tokens/src`; scansione anche di `pds/packages`
- [x] `packages/scripts/tests/server/…` -- nuovo percorso, più un caso: un file del tema in `pds/` modificato a mano è un blocco
- [x] `README.md` -- come si installa e si compila `pds/`

**Acceptance Criteria:**
- Given `pds/` pulito, when `pnpm install --frozen-lockfile`, `build`, `check-types`, `lint`, `test` al suo interno, then passano e il lockfile della root non cambia
- Given un clone senza `node_modules` né `dist` in `pds/`, when dalla root `pnpm build`, `check-types`, `lint`, `test`, `build-storybook`, then passano
- Given una seconda esecuzione in cache, when cambia un sorgente, il `package.json` o il `dist` di tokens, then i task elencati sono miss; senza modifiche sono hit
- Given `pds/` senza `node_modules` o senza il `dist` di tokens, when si lancia un comando diretto (`pnpm --filter web build`, `pnpm --filter @penpot-ds/ui check-types`, `pnpm --filter storybook build-storybook`), then fallisce e il messaggio dice di eseguire `pnpm pds:build`
- Given il tema in `pds/`, when `extract_theme` scrive, then i file vanno in `pds/packages/tokens/src` e la verifica li attribuisce a `extract_theme`

## Implementation Notes

- Il `git mv` è in stage da solo (10 rinomine R100), non committato: committando l'indice così com'è si ottiene il commit di solo spostamento; tutto il resto è fuori dallo stage.
- `pds/pnpm-lock.yaml` risolve `@fontsource/inter` 5.3.0 e `turbo` 2.10.7, le stesse versioni di prima nella root.
- `scripts/check-pds.mjs` arriva nello stage `builder` con `COPY . .`: nessun `COPY` dedicato.
- Il lockfile della root perde `tsup` (nessun altro lo usa); la voce `tsup` del catalogo in `pnpm-workspace.yaml` resta, inutilizzata.
- Verifica: comandi di `pds/` e della root verdi con `SKIP_ENV_VALIDATION=1` come in CI (il `.env` locale non dà `BETTER_AUTH_SECRET` a `next build`). Cache: miss su sorgente, `package.json` e `dist`; hit senza modifiche. `docker build` solo simulato (stage `deps` e `builder`); `storybook dev` controllato via HTTP (CSS del tema e font da `pds/`), non a vista.

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 1, low 2, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| `pds/turbo.json` non include `tsconfig.base.json` | medium | patch | `tokens/tsconfig.json` estende un file fuori dal pacchetto e `pds/turbo.json` non ha `globalDependencies`: cache hit dopo una modifica alla base |
| `check-pds.mjs` non copre `dev` e `test` | low | patch (solo README) | `dev` e `test` non compilano né leggono il `dist`; il criterio 3 nomina `check-types`, `lint`, `build`, `build-storybook`. Resta vero che il README promette il blocco su qualunque comando diretto |
| Nota sul `git mv` superata | low | respinto | la correzione modifica il plan di questa build; lo spostamento è il commit `d7b865e` |

## Design Notes

La PR si chiude in squash: il vincolo "rinomine al 100%" vale per `src/` anche dopo lo squash; `package.json`, `tsconfig.json` e README cambiano per forza.

## Verification

**Commands:**
- `pnpm --dir pds install --frozen-lockfile && pnpm --dir pds build && pnpm --dir pds check-types && pnpm --dir pds lint && pnpm --dir pds test` -- verde
- `pnpm install --frozen-lockfile && pnpm check-types && pnpm lint && pnpm build && pnpm test && pnpm build-storybook` -- verde (`test` richiede il DB)
- `git diff -M --stat <baseline> -- pds/packages/tokens/src` -- solo rinomine

**Manual checks:**
- `docker build` e smoke test compose: job `docker` in CI (qui Docker non c'è)
- `storybook dev`: il tema è renderizzato
