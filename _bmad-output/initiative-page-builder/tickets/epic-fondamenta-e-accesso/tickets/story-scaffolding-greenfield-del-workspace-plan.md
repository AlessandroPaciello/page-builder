---
title: 'Scaffolding greenfield del workspace'
type: 'feature'
ticket: 1
created: '2026-07-26'
status: 'done'
baseline_revision: '6d731044cdec9b781e58e105ef76a305438553c3'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 1
context: ['{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story fondativa (Epic 1, Story 1): non esiste codice applicativo, il workspace contiene solo `docs/` legacy e l'infrastruttura BMAD. Allo sviluppatore serve una base full-TypeScript avviabile su cui costruire tutto il resto.

**Approach:** Inizializzare il workspace con create-better-t-stack e la struttura monorepo (pnpm + Turborepo, `apps/web` + `packages/`), con versioni pinnate come da Architecture Spine e `packages/ui` predisposto come libreria componenti unica.

## Boundaries & Constraints

**Always:** monolite fullstack (AD-2): oRPC dentro le API routes di `apps/web`, nessun servizio backend separato; `apps/web` unico adapter inbound; nella struttura target il core di dominio esagonale sta in `packages/domain` (arriva in Story 1.2) con layering `tokens → primitives → {puck-components, ui}`; preservare `docs/`, `.git/`, `_bmad*/`, `.claude/`, `.github/` e il `.gitignore` esistente (non sovrascriverli); se il CLI genera nomi di cartella diversi da `apps/web`, rinominare per allinearsi allo spine.

**Never:** nessun `@puckeditor/core`, Puck o dipendenza dell'editor (Epic 3/4), nessun pacchetto "per sicurezza" non richiesto dagli AC; nessun package applicativo anticipato; nessun residuo JHipster/Strapi copiato o reintrodotto; nessun Radix ora (arriva con i componenti generati nella Story 2.4); nessun framework di test applicativo (il primo arriva in Story 1.2: la verifica qui è operativa, `pnpm dev` e `pnpm build`).

</frozen-after-approval>

## Code Map

- `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, `tsconfig.json`, `bts.jsonc`, `README.md`, `.nvmrc` -- root del workspace (catalog, task Turborepo, config create-better-t-stack)
- `.gitignore` -- esistente, unito con le regole dello stack
- `apps/web/**` -- Next.js App Router; route oRPC `src/app/api/rpc/[[...rest]]/route.ts`, route Better Auth `src/app/api/auth/[...all]/route.ts`
- `packages/{api,auth,config,db,env}/**` -- package generati dal template (oRPC, Better Auth, tsconfig condivisi, Prisma, validazione env)
- `packages/ui/**` -- libreria componenti unica `@penpot-ds/ui`: `src/domains/` (generato) e `src/editor/` (a mano)
- `packages/ui/scripts/check-boundaries.mjs` -- gate bloccante `domains/` ↛ `editor/`

## Tasks & Acceptance

**Execution:**
- [x] root del repo -- eseguire `npx create-better-t-stack@3.37.0 . --frontend next --backend self --database postgres --orm prisma --api orpc --auth better-auth --addons turborepo --package-manager pnpm --db-setup docker --git --install` (in cartella temporanea e poi spostare, se `.` non è accettato; con prompt interattivo usare `--yes` o rispondere con le stesse opzioni) -- scaffold del monorepo con `apps/web` e `packages/`, oRPC montato in `apps/web` (AC 1, 2)
- [x] `package.json` (root e `apps/web`), `pnpm-workspace.yaml` -- pinnare Next 16.x, React 19, Prisma 7.9+, Tailwind 4, TypeScript `~6.0` (ratificato nello Spine il 2026-09-05, era `~5.7+`), Node LTS, pnpm 10, Turborepo 2; allineare a mano con `pnpm add` + `pnpm install` se il CLI installa altro; niente `@puckeditor/core` (0.22.x) -- coerenza con lo Spine (AC 2)
- [x] codice scaffoldato -- verificare assenza di riferimenti JHipster/Strapi, avviare `pnpm dev`, eseguire `pnpm build` -- base pulita e avviabile (AC 1, 2)
- [x] `.gitignore` -- coprire `.next/`, `node_modules/`, `.turbo/`, env locali senza duplicati; non toccare `.github/`, `.claude/`, `_bmad/`, `_bmad-output/` -- igiene repo (AC 1)
- [x] `packages/ui/package.json` -- rimuovere `@base-ui/react`; export `.` → `src/domains`, `./editor` → `src/editor`; aggiornare gli import di `apps/web` -- AD-3/AD-11 riviste (AC 3)
- [x] `packages/ui/src/{domains,editor}/` -- spostare in `editor/` solo le primitive di `src/components/` (button, input, label, skeleton, sonner, dropdown-menu) -- header, mode-toggle, user-menu e sign-in-form restano in `apps/web/src/components/` e cambiano solo l'import verso `@penpot-ds/ui/editor` (AC 3)
- [x] `packages/ui/scripts/check-boundaries.mjs` -- lint bloccante sugli import `domains/**` → `editor/**`; verificare `pnpm build` e `pnpm check-types` -- il confine ha perso la barriera di package e va difeso da un check (AC 3)

**Acceptance Criteria:**
- Given un workspace vuoto (solo `docs/` legacy di riferimento), when eseguo lo scaffolding con create-better-t-stack (Next.js App Router, Node LTS, Prisma, Better Auth, oRPC) e configuro pnpm + Turborepo, then l'app Next parte in dev senza errori e il monorepo espone `apps/web` e la cartella `packages/`
- Given il workspace scaffoldato, when controllo dipendenze e codice, then le versioni sono pinnate come da architecture spine (Next 16.x, React 19, Prisma 7.9+, Tailwind 4), nessun residuo legacy (JHipster/Strapi) è presente e `@puckeditor/core` è fuori scope (Epic 3/4)
- Given `packages/ui` come libreria componenti unica (AD-3/AD-11 riviste, Sprint Change Proposal 2026-07-26), when lo ispeziono, then `src/domains/` (generato) ed `src/editor/` (a mano) esistono con export separati `.` e `./editor`, `@base-ui/react` è rimosso e una regola di lint bloccante vieta gli import `domains/**` → `editor/**`

## Implementation Notes

- Modello: claude-sonnet-5.
- Il CLI 3.37.0 chiedeva flag in più (`--payments none`, `--examples none`, `--web-deploy none`, `--server-deploy none`) e rifiuta `--yes` insieme ai flag di stack espliciti.
- Ambiente: `npm`/`npx`/`pnpm` fuori dal PATH non interattivo (nvm): servono `source ~/.nvm/nvm.sh && nvm use 22.23.1` e `corepack prepare pnpm@10 --activate`; `pnpm install` dalla root ha richiesto `CI=true` (`ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`).
- Scaffold in cartella temporanea, poi spostato nella root preservando `docs/`, `.git/`, `_bmad/`, `_bmad-output/`, `.claude/`, `.github/`, `.agents/`, `.opencode/` (non modificati) e il `.gitignore` (unito; regola `.DS_Store` non duplicata). Risultato: `apps/web` + `packages/{api,auth,config,db,env,ui}`.
- Versioni: Next 16.2.x, React 19.2.x, Tailwind 4.3.x, TypeScript 6.0.x (non soddisfaceva `~5.7+`, cioè `>=5.7 <5.8`; ratificato `~6.0`), pnpm 10.33.0, Turborepo 2.10.x, Node 22.23.1. Prisma allineato da `^7.8.0` a `^7.9.0` in catalog e `packages/db/package.json` (`prisma`, `@prisma/adapter-pg`).
- Primo giro: `pnpm dev` (`next dev --port 3001`, Next 16.2.12) risponde HTTP 200 su `http://localhost:3001`; `pnpm build` verde; grep ricorsivo senza JHipster/Strapi; `@puckeditor/core` non installato.
- `@base-ui/react` era importato da 8 componenti boilerplate. Su decisione di Alessandro potati gli 11 componenti chat-UI mai consumati (`src/components/{attachment,bubble,card,checkbox,empty,input-group,marker,message,message-scroller,textarea,tooltip}.tsx`, ~1000 righe) e rimosso `@shadcn/react`. Le 6 primitive usate riscritte senza headless: `button`/`input` nativi, `dropdown-menu` a mano (~250 righe: apri/chiudi, Escape con focus al trigger, click esterno, frecce/Home/End, chiusura su Tab), convenzione `render` del trigger conservata (call site `mode-toggle`/`user-menu` invariati).
- `.` → `src/domains/index.ts` (barrel vuoto per il generatore), `./editor` → `src/editor/index.ts`.
- Decisione di Alessandro (2026-09-05): `header`/`mode-toggle`/`user-menu`/`sign-in-form` non si spostano, perché `@penpot-ds/ui` avrebbe dovuto dipendere da Better Auth (`authClient`) e quel chrome viene sostituito in Epic 4 (finding deferred registrato).
- Gate di confine: zero dipendenze (nessun linter nel repo né ratificato dallo Spine), su `pnpm lint` → `turbo run lint`; verificato rosso (import via package name e relativo `../editor/button`) e poi verde.
- Applicate le 21 patch della prima review: `env`/`globalEnv` in `turbo.json`; `.gitignore` esteso a `.env.*` salvo esempi (verificato con `git check-ignore`); `engines` + `.nvmrc`; gate sulla reference OpenAPI; `apps/web/tsconfig.json` estende `@app/config/tsconfig.base.json` (ha pescato un import inutilizzato in `mode-toggle`); `packages/env/src/web.ts` valida `NEXT_PUBLIC_SERVER_URL` (anche `baseURL` di `createAuthClient`); nuovo `packages/env/src/skip-validation.ts` (non si accende su `"false"`/`"0"`); slash finale normalizzato in `packages/env/src/server.ts`; `--font-sans`/`--font-mono` sui font caricati; `createContext` dopo il match della rotta e in try/catch (gli interceptor `onError` coprono solo le procedure).
- La patch su `createContext` chiude solo il caso 404 (zero query su rotta inesistente), non `healthCheck`: serve un contesto lazy, rimandato a Story 1.5.
- Non fatto deliberatamente: nessun linter generale (ESLint/Biome), decisione di stack non ratificata e fuori story.
- Verifiche dopo Task 5 (Node 22.23.1, pnpm 10.33.0): `check-types` 6/6, `build`, `lint` EXIT 0; dev `/`, `/login`, `/api/rpc/api-reference` → 200; produzione `/api/rpc/api-reference` → 404; markup SSR del dropdown corretto (`data-slot="dropdown-menu"`, trigger con `aria-haspopup="menu"`, contenuto assente se chiuso).
- Azione manuale richiesta in locale: `docker-compose.yml` rinominato da `app` a `page-builder`/`page_builder` (progetto, container, volume, `POSTGRES_DB`); `.env` già allineato (`NEXT_PUBLIC_SERVER_URL`, `DATABASE_URL`), container da ricreare con `pnpm db:down && pnpm db:start && pnpm db:push`. Nessuna migration nel repo, dati solo account di prova.
- Post seconda review: `check-boundaries.mjs` riscritto (contenuto intero senza commenti, `.mts`/`.cts`, traversal, anche `src/lib/` e `src/hooks/`); 6 tentativi di elusione (multi-riga, `.mts`, traversal assoluto e relativo, `import()` dinamico, re-export via `lib/`) tutti EXIT 1, commento che nomina "editor" EXIT 0. `data-slot="button"` verificato sul markup di produzione (killato un `next-server` residuo che mascherava il fix); `/api/rpc/api-reference-export` → 404.
- File toccati nel Task 5 e nelle patch: `packages/ui/{package.json,tsconfig.json,components.json}`, `packages/ui/src/{domains/index.ts,editor/*,styles/globals.css}`, `packages/ui/scripts/check-boundaries.mjs`, `packages/env/{package.json,src/server.ts,src/web.ts,src/skip-validation.ts}`, `packages/api/src/{context.ts,routers/index.ts}`, `packages/db/{docker-compose.yml,prisma.config.ts}`, `apps/web/{package.json,tsconfig.json,components.json,.env.example}`, `apps/web/src/{index.css,lib/auth-client.ts,app/layout.tsx,app/page.tsx,app/api/rpc/[[...rest]]/route.ts}`, `apps/web/src/components/{mode-toggle,providers,sign-in-form,sign-up-form,user-menu}.tsx`, root (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, `.gitignore`, `README.md`, `.nvmrc`), `_bmad-output/initiative-page-builder/archive-v6/sprint-status.yaml` (status `review`), `ARCHITECTURE-SPINE.md` (riga 184, TypeScript → `~6.0`).

## Plan Change Log

- 2026-07-26: scaffold greenfield completato con create-better-t-stack@3.37.0; Prisma allineato a `^7.9.0`; `.gitignore` aggiornato per unione; `pnpm dev` e `pnpm build` verificati; story pronta per review.
- 2026-09-05: applicata la Sprint Change Proposal su AD-11 (approvata da Alessandro): AC2 corretto sul falso pin di `@puckeditor/core`, nuovo AC3 e Task 5 per `packages/ui`; sciolto il decision-needed bloccato da AD-11.
- 2026-09-05: Task 5 completato (AC3); sciolti i 3 decision-needed residui (TS 6 ratificato, naming ibrido `page-builder`/`@penpot-ds/ui`, contraddizione su `@puckeditor/core`) e applicate le 21 patch; `check-types`, `build`, `lint` verdi; gate OpenAPI verificato in produzione.
- 2026-09-05: seconda code review, 10 patch applicate e verificate; il finding più rilevante era il gate di confine aggirabile con un import multi-riga. Story confermata pronta per review.

## Review Triage Log

Round 1 — 2026-07-26 (Blind Hunter + Edge Case Hunter + Acceptance Auditor), base `main...HEAD`; `pnpm build` EXIT 0, `check-types` EXIT 0 (6/6), nessun segreto nei chunk client. 4 decision, 21 patch, 10 defer.

- [Review][Decision] `packages/ui` occupava lo slot di `@penpot-ds/ui` con uno stack UI concorrente (`@base-ui/react`, `@shadcn/react`, `shadcn`, `cva`, `tailwind-merge`) contro AD-3; bloccata in attesa della revisione di AD-11 — sciolta il 2026-09-05: `packages/ui` è la libreria unica, nessuna violazione; restano rimozione di `@base-ui/react` e separazione `domains/`↔`editor/` con lint (Task 5).
- [Review][Decision] TypeScript `^6` (6.0.3) contro Spine `~5.7+`, caret su major del compilatore (incoerente con `better-auth` esatto) [pnpm-workspace.yaml:12] — Alessandro ratifica TS 6: Spine `~6.0`, catalog `~6.0` (downgrade più rischioso su workspace verde 6/6).
- [Review][Decision] Naming ai default del CLI (`app`, `@app/*`, metadata, docker-compose) — Alessandro sceglie l'ibrido: `@penpot-ds/*` solo al design system (Spine riga 170); root `page-builder`, `packages/ui` → `@penpot-ds/ui` (path mapping, `components.json`, `index.css`, import); `api/auth/config/db/env` restano `@app/*`; aggiornati `layout.tsx`, `README.md`, `page.tsx`, `docker-compose.yml`.
- [Review][Decision] AC2 elencava `@puckeditor/core` tra i pin, Task 2 lo vietava — AC2 riscritto (anche in `epics.md:139`): fuori scope; 0 occorrenze nel repo.
- [Review][Patch] Cache Turborepo cieca alle env (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`) [turbo.json:5-9] — applicata.
- [Review][Patch] `.gitignore` non copre `.env.production`/`.env.development` [.gitignore:23-25] — applicata.
- [Review][Patch] Node LTS non pinnato (`engines`, `.nvmrc`) [package.json:34] — applicata.
- [Review][Patch] `OpenAPIReferencePlugin` senza gate: `/api/rpc/api-reference` esposto in produzione [apps/web/src/app/api/rpc/[[...rest]]/route.ts:17-22] — applicata.
- [Review][Patch] `apps/web/tsconfig.json` non estende `@app/config/tsconfig.base.json` (mancano i flag stretti) — applicata.
- [Review][Patch] `packages/env/src/web.ts` non valida nulla mentre README e `.env.example` promettono fail-fast — applicata.
- [Review][Patch] Task `lint` in turbo.json senza script né linter: gate fantasma — applicata.
- [Review][Patch] `sign-in-form`, `sign-up-form`, `user-menu` senza `"use client"` — applicata.
- [Review][Patch] `createContext` prima del match della route e fuori da `onError`: query DB su 404 e `healthCheck`, errori non loggati — applicata (parziale, vedi round 2).
- [Review][Patch] `db:start`/`db:migrate` `persistent: true` con compose detached [turbo.json:26-37] — applicata.
- [Review][Patch] Slash finale non normalizzato su `CORS_ORIGIN`/`BETTER_AUTH_URL` [packages/auth/src/index.ts:13] — applicata.
- [Review][Patch] `@orpc/tanstack-query` e `@tanstack/react-query*` fuori dal `catalog:` [apps/web/package.json] — applicata.
- [Review][Patch] `context.auth: null` campo fantasma [packages/api/src/context.ts:9] — applicata.
- [Review][Patch] `privateData` usa `context.session?.user` dietro `protectedProcedure` [packages/api/src/routers/index.ts:12] — applicata.
- [Review][Patch] `skipValidation` vero anche con `"false"`/`"0"` [packages/env/src/server.ts:14] — applicata.
- [Review][Patch] `createAuthClient({})` senza `baseURL` [apps/web/src/lib/auth-client.ts:3] — applicata.
- [Review][Patch] `--font-sans: "Inter Variable"` mai caricato, Geist scaricato e non usato [packages/ui/src/styles/globals.css:79] — applicata.
- [Review][Patch] `@types/node` divergente (`^20` vs `^22.13.14`) — applicata.
- [Review][Patch] Dipendenze di build in `dependencies` (`babel-plugin-react-compiler`, `@swc/helpers`, CLI `shadcn`) — applicata.
- [Review][Patch] Metadata, README e ASCII art fermi al template — applicata.
- [Review][Patch] `prisma.config.ts` usa un path `dotenv` relativo alla cwd che cabla `apps/web` nel layer DB — applicata.
- [Review][Defer] Nessun test, task `test` o CI — fuori scope (Story 1.2).
- [Review][Defer] Nessuna protezione CSRF sulle rotte RPC [route.ts:49-53] — nessuna mutation ancora; Story 1.5.
- [Review][Defer] Registrazione senza `requireEmailVerification`, `minPasswordLength` server-side, `rateLimit` [packages/auth/src/index.ts:14-16] — Story 1.4.
- [Review][Defer] Form auth senza `aria-invalid`/`aria-describedby`/live region — a11y-baseline in Epic 2.
- [Review][Defer] `isLoading`/`isError` non gestiti in `dashboard.tsx` e `page.tsx` — codice demo sostituito in Epic 4.
- [Review][Defer] Percorso SSR di `orpc.ts` codice morto (nessun prefetch server-side, fetch loopback senza timeout, nessun `MutationCache`) — si attiva in Epic 4/6.
- [Review][Defer] `output: "standalone"` assente in `next.config.ts` — Story 1.6.
- [Review][Defer] `composite`/`declaration`/`outDir` inerti nei tsconfig dei package — cargo-cult del template.
- [Review][Defer] `check-types`/`build` non dipendono da `db:generate` — innocuo, client Prisma committato.
- [Review][Defer] `docker-compose.yml`: porta 5432 hardcoded e `postgres:18` non pinnata a patch — solo dev locale.

Round 2 — 2026-09-05 (stesse tre lenti), base delta non committato (Task 5 + 21 patch). 0 decision-needed, 10 patch, 4 defer, 3 false.

- [Review][Patch] Gate di confine aggirabile (import multi-riga come in `user-menu.tsx`, `.mts`/`.cts`, `lib/../editor`, `src/lib/` e `src/hooks/` non scansionati); EXIT 0 verificato [check-boundaries.mjs:59] — script riscritto.
- [Review][Patch] `apps/web/tsconfig.json` mappa `@penpot-ds/ui/*` e bypassa la `exports` map [apps/web/tsconfig.json:19] — mappatura rimossa; `check-types` e `build` verdi.
- [Review][Patch] `pnpm lint` non collegato a nulla (CI già deferred) — `build` dipende da `lint`.
- [Review][Patch] `data-slot` di `Button` sovrascritto via `render={<Button/>}` [packages/ui/src/editor/button.tsx:53,55] — spostato dopo `{...props}`.
- [Review][Patch] Gate OpenAPI su `env.NODE_ENV` Zod (default `"development"`): fail-open su deploy futuro — legge `process.env.NODE_ENV`.
- [Review][Patch] Prefisso `/api/rpc/api-reference` con `startsWith` — richiesto confine di path per `/api/rpc` e la reference (`===` o seguito da `/`).
- [Review][Patch] `db:migrate` (`prisma migrate dev`, chiede stdin) aveva perso `persistent` senza sostituto — `interactive: true`.
- [Review][Patch] Patch `createContext` chiude solo il 404: `healthCheck` fa ancora la query di sessione — nota corretta, contesto lazy rimandato a Story 1.5.
- [Review][Patch] Bookkeeping TS: Task 2 e Completion Note citavano `~5.7+` (affermazione semver falsa), Spine scriveva `~6.0+` (non valido), `sprint-status.yaml` fuori dal File List — corretti.
- [Review][Patch] Sotto-task di Task 5 spuntato col testo originale contraddetto dalla nota — riscritto secondo la decisione.
- [Review][Defer] Menu a tendina a mano: due menu condividono Escape/focus, nessun portal/collision detection, `ArrowUp` fuori item va al penultimo, `{...props}` sovrascrive `ref`/`onKeyDown`, ARIA incompleta, `Tab` senza `preventDefault()` — tradeoff discusso, non raggiungibile oggi; rivedere in Story 2.4 o prima.
- [Review][Defer] Alias di `components.json` puntano al barrel `editor`: un componente aggiunto dal CLI shadcn resta invisibile finché non si aggiorna il barrel — non esercitato.
- [Review][Defer] Normalizzazione URL env solo sullo slash finale — config di chi fa il deploy, non input esterno.
- [Review][Defer] `prisma.config.ts` senza errore dedicato se manca `apps/web/.env` — `env()` di Prisma già leggibile.
- [Review][False] Valori ignoti di `SKIP_ENV_VALIDATION` — validazione attiva è il default sicuro voluto.
- [Review][False] Crash client su `process.env` in `skip-validation.ts` — il bundle Next include il polyfill di `process`.
- [Review][False] `NEXT_PUBLIC_SERVER_URL` obbligatorio fa fallire la build — è il fail-fast richiesto.

## Design Notes

Fonti: `_bmad-output/initiative-page-builder/archive-v6/epics.md` (Story 1.1 e `[STARTER]`: create-better-t-stack 3.37.0, PostgreSQL 18, Better Auth, oRPC e gli altri pin); Spine `#Stack`, `#Structural Seed`, `#AD-2`. Flag CLI verificati a luglio 2026 su [npm](https://www.npmjs.com/package/create-better-t-stack), [GitHub](https://github.com/AmanVarshney01/create-better-t-stack), [Quickstart](https://mintlify.wiki/amanvarshney01/create-better-t-stack/quickstart).

Subito dopo lo scaffold `packages/` può contenere solo boilerplate: i package di dominio e design system (domain, tokens, primitives, puck-components, ui, commerce-provider, scripts, storybook) arrivano nelle story successive.

## Verification

**Commands:**
- `pnpm dev` -- expected: `apps/web` risponde senza errori
- `pnpm build` -- expected: EXIT 0, con `lint` come dipendenza
- `pnpm check-types` -- expected: EXIT 0 su 6/6 package
- `pnpm lint` -- expected: EXIT 0; EXIT 1 sui tentativi di elusione del confine

**Manual checks (if no CLI):**
- Server di produzione: `/api/rpc/api-reference` → 404; `data-slot="button"` nel markup
