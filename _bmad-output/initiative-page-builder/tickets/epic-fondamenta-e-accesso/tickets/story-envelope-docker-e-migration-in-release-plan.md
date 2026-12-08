---
title: 'Envelope Docker e migration in release'
type: 'feature'
ticket: 6
created: '2026-09-06'
status: 'done'
baseline_revision: '41f7323fa06fad2dd8e61d54036070175e2dd0d7'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md'
  - '{project-root}/_bmad-output/initiative-page-builder/deferred-work.md'
  - '{project-root}/_bmad-output/initiative-page-builder/tickets/epic-fondamenta-e-accesso/tickets/story-modello-dati-e-invariante-di-pubblicazione-a-livello-db-plan.md'
  - '{project-root}/_bmad-output/initiative-page-builder/tickets/epic-fondamenta-e-accesso/tickets/story-context-orpc-con-principal-e-policy-deny-by-default-plan.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Come operatore voglio che l'app sia deployabile in modo portabile con lo schema sempre applicato prima dell'avvio: mancano `output: "standalone"`, `Dockerfile` e `.dockerignore`.

**Approach:** Un'immagine Docker standalone e l'esecuzione delle migration in fase di release, in un container separato dall'app, con ordinamento garantito da docker compose (Envelope operativo dello Spine).

## Boundaries & Constraints

**Always:**
- Ordinamento `postgres(healthy) → migrate(completed) → app(running)`: se le migration falliscono, il deploy fallisce (`service_completed_successfully`).
- In release solo `prisma migrate deploy`: l'indice parziale AD-7 vive in SQL esplicito.
- Stesso artefatto in dev/staging/prod: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN` sono runtime-only; `NEXT_PUBLIC_SERVER_URL` è l'unica variabile per-build (baked nel bundle client, `ARG` del builder; senza, il client Better Auth resta senza `baseURL`). Nessun `.env` committato o copiato nell'immagine.
- Nel runner `PORT=3000` e `HOSTNAME=0.0.0.0` (`dev` usa 3001); il mapping host è scelta dell'operatore.
- Gate rosso se manca l'infrastruttura, mai verde vacuo; dipendenze via catalog pnpm; le versioni delle base image si pinnano nel Dockerfile.
- Log su stdout e nessun catch-all silenzioso.

**Never:**
- Mai `db:push`/`migrate dev` in release; niente migrate dentro l'immagine app né entrypoint con wait-and-migrate o retry infiniti.
- Non toccare `packages/domain`, le migration esistenti (nessuna nuova), `apps/web/src`, le versioni dello stack pinnate dallo Spine, il compose di dev `packages/db/docker-compose.yml` (salvo la pinnatura dell'immagine postgres).
- Nessuno stack di osservabilità; logging/monitoring di dettaglio, provider DB/orchestratore e backup sono Deferred nello Spine.
- Storage condiviso del rate limit (DB/Redis) rimandato alla prima topologia multi-istanza.
- Email verification non attivata di default (la decisione di attivarla è di Alessandro, via flag env).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Happy path | DB vuoto, compose up | migration applicate, indice `page_version_published_unique` in `pg_indexes`, `curl` home 200 | N/A |
| Idempotenza | migration già applicate | secondo `migrate deploy` no-op, exit 0 | N/A |
| Fallimento migrate | DB irraggiungibile o migration rotta | app mai avviata | migrate exit ≠ 0 |
| Solo env | nessun `.env` montato | validazione t3-env a runtime passa, sign-in e chiamata oRPC funzionano | N/A |
| Cookie di sessione | sign-up/sign-in su compose | `SameSite` verificato empiricamente (atteso `lax`) | se diverso, configurarlo esplicitamente |
| Drift schema↔migrations | migration di un campo rimossa | step CI rosso; ripristinata, verde | exit ≠ 0 |

</frozen-after-approval>

## Code Map

- `apps/web/next.config.ts` -- prima solo `typedRoutes` + `reactCompiler`
- `apps/web/.env.example` -- nota build-time/runtime
- `Dockerfile` -- nuovo, root: multi-stage `deps`/`builder`/`runner`/`migrator`
- `.dockerignore` -- nuovo, root
- `docker-compose.release.yml` -- nuovo, root: `postgres`/`migrate`/`app`
- `packages/env/src/server.ts` -- validazione t3-env server
- `packages/auth/src/index.ts` -- config Better Auth
- `packages/db/prisma.config.ts` -- risolve `DATABASE_URL` (env esportata vince su `apps/web/.env`, `dotenv` con `override: false`)
- `packages/db/docker-compose.yml` -- compose di sviluppo (solo Postgres, porta 5432 hardcoded); forma dell'healthcheck da riusare
- `.github/workflows/ci.yml` -- già con service `postgres:18` (ci/ci), `SKIP_ENV_VALIDATION=1`, `DATABASE_URL` placeholder, `migrate deploy` prima di `pnpm test`
- `README.md` -- sezione "Deploy"
- `_bmad-output/initiative-page-builder/deferred-work.md` -- voci delle review 1-1 e 1-3
- `_bmad-output/initiative-page-builder/archive-v6/sprint-status.yaml` -- stato story

## Tasks & Acceptance

**Execution:**
- [x] `apps/web/next.config.ts` -- aggiunto `output: "standalone"`, verificato con `next build` (struttura monorepo e client Prisma nel trace) -- immagine standalone (chiude voce review 1-1)
- [x] `apps/web/.env.example` -- documentato lo split env build-time/runtime -- stesso artefatto tra ambienti
- [x] `Dockerfile` -- stage `deps` (lockfile + manifest, `pnpm install --frozen-lockfile`), `builder` (`turbo run build --filter=web`, `SKIP_ENV_VALIDATION=1` e `DATABASE_URL` placeholder come in CI, con commento), `runner` (solo standalone + `.next/static`, non-root, `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`, `EXPOSE 3000`, `CMD ["node", "apps/web/server.js"]`, `COPY --chown=nextjs:nodejs` perché la cache ISR richiede `.next` scrivibile, altrimenti EACCES); base `node:22.23.1-slim` pinnata a patch, allineata a `.nvmrc`; niente `public/` né `sharp` aggiunti a mano (l'app non usa `next/image` né `public/`) -- immagine minima
- [x] `Dockerfile` -- stage `migrator` dal builder con `CMD ["pnpm", "--filter", "@app/db", "exec", "prisma", "migrate", "deploy"]` (image `page-builder-migrate:latest`); entrypoint app solo `node apps/web/server.js` -- l'ordinamento è del compose, non dell'app
- [x] `.dockerignore` -- esclude `node_modules`, `.next`, `.git`, `_bmad*`, `docs`, `.env*` (salvo `.env.example`), artefatti di build, `.github`, compose di dev -- il build context è l'intero repo
- [x] `docker-compose.release.yml` -- `postgres:18.1` (healthcheck `pg_isready`, volume dati), `migrate` (target `migrator`, dopo `service_healthy`, `restart: "no"`), `app` (target `runner`, dopo `service_completed_successfully` + postgres healthy); credenziali `${POSTGRES_*}` con `:?`, nessun dato sensibile nel file -- fail-closed
- [x] `packages/auth/src/index.ts`, `packages/env/src/server.ts` -- `TRUSTED_PROXIES` via env (lista separata da virgole, default `[]`) con subnet dichiarata nel compose (default `172.28.0.0/16`, perché la CIDR compose è dinamica); `REQUIRE_EMAIL_VERIFICATION` (default `false`) con `sendVerificationEmail` stub su stdout -- hardening di release da deferred-work (nessun provider email nello Spine)
- [x] Cookie Better Auth -- verificato `SameSite=Lax` su compose reale, nessuna config aggiunta -- il default è corretto (stesso origin)
- [x] `README.md` -- sezione "Deploy" (build/up, env richieste con rimando a `apps/web/.env.example`, build-time vs runtime) e "Limitazioni documentate" (rate limit in-memory per-processo, accettato per il single-instance) -- operabilità
- [x] `.github/workflows/ci.yml` -- job `docker`: build di `runner` e `migrator` (cache condivisa, nessun push) + smoke compose (`.env` di test, `up -d --wait app`, `curl` home 200, log dump se rosso, teardown con `--if always`) -- gate CI
- [x] `.github/workflows/ci.yml`, `packages/db/prisma.config.ts` -- step "Drift check (schema ↔ migrations)" nel job `ci` con `prisma migrate diff --from-migrations ./prisma/migrations --to-schema ./prisma/schema --exit-code`; `datasource.shadowDatabaseUrl` opzionale via `SHADOW_DATABASE_URL`, DB `ci_shadow` creato nel job -- voce review 1-3
- [x] `packages/db/docker-compose.yml` -- pin `postgres:18.1` -- chiude un limite noto
- [x] Verifica end-to-end locale -- percorso felice, idempotenza e fallimento -- prova degli AC
- [x] `deferred-work.md`, `sprint-status.yaml` -- 6 voci chiuse con nota e verifica (5 della review 1-1: standalone, SameSite, trustedProxies, rate limit, email verification; 1 della 1-3: drift check) -- tracking

**Acceptance Criteria:**
- Given l'app e le migration definite, when costruisco l'immagine (`output: standalone`) e avvio con docker compose (app + Postgres), then `prisma migrate deploy` gira prima dell'avvio dell'app e l'app risponde in ambiente containerizzato
- Given lo stesso artefatto, when lo uso in dev/staging/prod, then la configurazione arriva via env

## Implementation Notes

- Modello usato: `opencode-go/glm-5.3-flash` (2026-09-06).
- Migration in container separato (stage `migrator`), mai nel runner. Runner verificato puro: `docker run page-builder-app ls apps/web` mostra solo `node_modules/package.json/server.js`; nessun `packages/db`, nessun binario prisma in `node_modules/.bin`, nessun file di migration.
- Standalone verificato: `apps/web/.next/standalone/apps/web/server.js` presente; `node_modules/.pnpm` contiene `@prisma/client@7.9.0` e il chunk `*_query_compiler_*_wasm-base64`; `@app/db` non appare come symlink perché la source TS è bundlata nei chunk server; `sharp` compare nel trace di Next. Smoke locale di `server.js`: home 200, `/api/rpc/healthCheck` 405 su GET (handler attivo).
- Sorpresa: il postinstall `prisma generate` nello stage `deps` richiede anche `prisma.config.ts` + `prisma/schema`; copiati prima dell'install. Le migration restano fuori da deps/builder/runner (arrivano solo in `migrator`).
- Sorpresa Prisma 7: il drift check usa `--exit-code` e `--to-schema` (non `--exitcode`/`--to-schema-datamodel`) e `--from-migrations` richiede lo shadow DB.
- Compose: interpolazioni `${VAR:?...}` quotate (i `:` non quotati rompono il parse YAML) e messaggi con `-` al posto di `:`; subnet esplicita per coincidere con `TRUSTED_PROXIES`.
- Segnale noto, non bloccante: WARN di Better Auth "Rate limiting could not determine a client IP" per richieste dal gateway Docker senza XFF (host→container via port mapping).
- La smoke CI usa la home come health probe: non c'è un endpoint health e `healthCheck` oRPC è POST-only. Il build dei due target condivide lo stage `builder`.
- E2E: `up -d --wait app` → postgres healthy, migrate "All migrations have been successfully applied" (exit 0), app "Ready"; indice AD-7 in `pg_indexes`; home 200; sign-up/sign-in 200 con `SameSite=Lax`; `POST /api/rpc/healthCheck` → `{"json":"OK"}`; solo env via compose.
- Idempotenza: `compose run --rm migrate` → "No pending migrations to apply", exit 0.
- Fail-closed: `DATABASE_URL` su `nohost` → migrate exit 1, `up -d --wait app` exit 1 ("didn't complete successfully"), app in stato `created`.
- Email: con `REQUIRE_EMAIL_VERIFICATION=true` link di verifica su stdout (`[email-verification stub] ...`) e sign-in 403 `EMAIL_NOT_VERIFIED`; con OFF sign-in OK.
- Drift: tutte le migration → exit 0; senza `20260905180753_user_role` → exit 2 (colonna `role` rilevata).
- Gate repo verdi: check-types, lint, test (66), build.
- Non toccati: `packages/domain`, migration esistenti, `apps/web/src`, versioni dello stack.

## Plan Change Log

- 2026-09-06 — Story creata via create-story (analisi di epics, Spine, 6 voci deferred-work, story 1.3, stato repo, ricerca web su Docker Next 16 + Prisma 7). Status → ready-for-dev.
- 2026-09-06 — Implementazione completa, E2E locale verificato, gate repo verdi. Status → review.

## Review Triage Log

- [Review][Patch] `REQUIRE_EMAIL_VERIFICATION` non inoltrata nell'`environment:` del servizio `app` [docker-compose.release.yml:80-88]: impostarla nel `.env` di release non aveva effetto; contraddiceva l'AC su config via env e la verifica ON/OFF dichiarata su compose reale — risolto con `REQUIRE_EMAIL_VERIFICATION: ${REQUIRE_EMAIL_VERIFICATION:-false}`.
- [Review][Patch] `up -d --wait app` senza `--wait-timeout` [.github/workflows/ci.yml:122]: job appeso fino al timeout globale — risolto con `--wait-timeout 120`.
- [Review][Patch] README § Deploy senza avviso che `docker compose down -v` (teardown CI, [.github/workflows/ci.yml:140]) cancella il volume Postgres di una release reale — risolto con avviso esplicito.
- [Review][Defer] `migrate` e `app` hanno due blocchi `build:` separati in compose: nessuna garanzia di stesso stato sorgente in rebuild ad-hoc — deferred, rischio strutturale pre-esistente al pattern scelto, non bloccante.

## Design Notes

Con `standalone` il runner contiene solo ciò che il file-tracing include: niente `prisma.config.ts`, migration o CLI. Il client Prisma 7 è rust-free (nessun query engine da copiare), ma `migrate deploy` richiede il CLI, la config e lo schema engine; i problemi documentati nascono dal migrare dentro il container standalone. Da qui il container separato con il tree completo. Se il build diventerà pesante, valutare un'immagine `tools` dedicata, non il ritorno a "migrate nell'app". File di release alla root (non `deploy/`) finché restano pochi. Nessuna nuova decisione da registrare nello Spine.

Fonti esterne: github.com/prisma/prisma/discussions/29369 e 28759; prisma.io/docs/guides/deployment/docker; prisma.io/docs/orm/v6/more/upgrades/to-v7; nextjs.org/docs/app/guides/self-hosting ed examples/with-docker; better-auth.com (emailVerification). Fonte AC: `archive-v6/epics.md`, Story 1.6.

## Verification

**Commands:**
- `docker build` (target `runner` e `migrator`, da repo pulito) -- expected: verde, `pnpm install --frozen-lockfile` riesce
- `docker compose -f docker-compose.release.yml up -d --wait app` -- expected: migrate exit 0, poi app pronta; home 200
- `docker compose -f docker-compose.release.yml run --rm migrate` -- expected: "No pending migrations to apply", exit 0
- `prisma migrate diff --from-migrations ./prisma/migrations --to-schema ./prisma/schema --exit-code` (con `SHADOW_DATABASE_URL`) -- expected: exit 0; 2 se manca una migration
- `pnpm check-types`, `pnpm lint`, `pnpm test`, `pnpm build` -- expected: verdi, 66 test

**Manual checks:**
- `pg_indexes` contiene `page_version_published_unique`; `Set-Cookie` porta `SameSite=Lax`.
