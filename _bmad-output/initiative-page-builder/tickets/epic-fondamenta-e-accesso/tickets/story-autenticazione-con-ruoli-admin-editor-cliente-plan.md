---
title: 'Autenticazione con ruoli Admin/Editor/Cliente'
type: 'feature'
ticket: '4'
created: '2026-09-05'
status: 'done'
baseline_revision: 'ba2ce3f9a35676c4bac414c053f02fbd96b7cc5d'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md', '{project-root}/_bmad-output/initiative-page-builder/spec-page-builder/rbac-matrix.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Un utente deve potersi autenticare e avere un ruolo riconosciuto dal sistema, perché le operazioni successive possano essere autorizzate per ruolo (FR12 fondamenta). Better Auth era già configurato (adapter Prisma, email/password, `nextCookies()`), ma senza ruoli né hardening.

**Approach:** Colonna persistente `user.role` (default `CLIENTE`) proiettata in sessione via `user.additionalFields`, tassonomia `Role` con normalizzazione fail-fast, hardening server-side di Better Auth e un guard server-side minimale sulla dashboard.

## Boundaries & Constraints

**Always:**
- AD-4: Better Auth fornisce identità + ruolo grossolano (`Principal { userId, role }`), auth ≠ authz; `role ∈ {ADMIN, EDITOR, CLIENTE}`; deny-by-default (read e write).
- Il ruolo è dato di dominio persistente: colonna `user.role` NOT NULL, non un campo computato o solo-sessione.
- Nessun percorso di sign-up può produrre un utente ADMIN/EDITOR: default `CLIENTE` (minor privilegio), `input: false`, documentato nel test. Il sign-up resta aperto.
- Un ruolo non riconosciuto non è mai trattato come ammesso.
- Il test DB richiede Postgres reale (docker compose di `packages/db`): senza `DATABASE_URL` fallisce chiaramente, mai skip silenzioso; gira in CI sul service container postgres.
- Migration con `--create-only` + revisione SQL, secondo `migrate dev` "already in sync"; client `packages/db/prisma/generated/` rigenerato e committato; dipendenze condivise dal catalog pnpm.

**Never:**
- Niente plugin `admin` di Better Auth (aggiunge `role/banned/banReason/banExpires` e gestione utenti): per tre ruoli fissi non serve.
- Niente UI/endpoint di assegnazione ruoli (non richiesti dagli AC): in dev promozione manuale via SQL/seed, debito in `deferred-work.md`.
- Non toccare `packages/domain`, la rotta oRPC `/api/rpc` né la back-relation `assignments` su `User`: Principal nel context ed enforcement RBAC sono Story 1.5.
- `requireEmailVerification` non attivato (nessun provider email previsto dallo Spine): la decisione va scritta in `deferred-work.md`, non in un commento.
- A11y dei form (aria-invalid, live region) rimandata a Epic 2.
- Versioni pinnate dello Spine invariate (better-auth 1.6.23 da catalog).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Sign-up normale | payload senza `role` | utente `CLIENTE` | No error expected |
| Sign-up con ruolo forzato | `role: "ADMIN"` nel payload | resta `CLIENTE` in DB e in sessione | campo non onorato (`input: false`) |
| Password corta | chiamata diretta a `/api/auth/sign-up/email` | rifiutata | 400 |
| Senza sessione | nessun cookie o cookie invalido su risorsa protetta | mai 200 | redirect `/login` |
| Ruolo fuori tassonomia | valore DB sconosciuto, sessione valida | non ammesso | `parseRole` fail-fast; il guard fa redirect |

</frozen-after-approval>

## Code Map

- `packages/auth/src/index.ts` -- configurazione Better Auth: ruolo, hardening, re-export ruoli
- `packages/auth/src/roles.ts` -- tassonomia `Role` e normalizzazione
- `packages/auth/tests/` (`setup-env.ts`, `roles.test.ts`, `auth.integration.test.ts`), `packages/auth/vitest.config.ts`, `packages/auth/package.json` -- test di `@app/auth`
- `packages/db/prisma/schema/auth.prisma` -- modelli Better Auth (`User/Session/Account/Verification`)
- `packages/db/prisma/migrations/20260905180753_user_role/migration.sql` -- colonna `role`
- `packages/db/prisma/generated/` -- client rigenerato (`models/User.ts`, `internal/*.ts`)
- `packages/db/tests/role.integration.test.ts` -- default del ruolo; pattern da `packages/db/tests/invariants.integration.test.ts`
- `apps/web/src/app/dashboard/page.tsx` -- guard e visualizzazione del ruolo
- `apps/web` (`sign-in-form.tsx`, `sign-up-form.tsx`, `user-menu`, `/login`, `/api/rpc/[[...rest]]`) -- preesistenti
- `_bmad-output/initiative-page-builder/deferred-work.md` -- voce hardening (review 1-1) e nuovi debiti

## Tasks & Acceptance

**Execution:**
- [x] `packages/db/prisma/schema/auth.prisma` -- `role String @default("CLIENTE")` non nullable su `User`, colonna camelCase in tabella `user` -- ruolo persistente (AC 1)
- [x] `packages/db/prisma/migrations/` + `generated/` -- migration `--create-only` con SQL rivisto, client rigenerato e committato -- schema e client coerenti (AC 1)
- [x] `packages/auth/src/index.ts` -- `user.additionalFields.role` (`type: "string"`, `defaultValue: "CLIENTE"`, `input: false`) -- ruolo in `session.user` client e server, non assegnabile dal client (AC 1)
- [x] `packages/auth/src/index.ts` -- `emailAndPassword.minPasswordLength` server-side e `rateLimit` esplicito (finestra e max) -- la policy Zod dei form è bypassabile via API diretta (AC 1)
- [x] `_bmad-output/initiative-page-builder/deferred-work.md` -- `requireEmailVerification` lasciato `false` con decisione e debito registrati; voce hardening chiusa; debito assegnazione ruoli -- gate di sicurezza reale in release
- [x] `packages/auth/src/roles.ts` -- union `Role` e normalizzazione zod del valore DB grezzo, che rifiuta valori sconosciuti -- deny-by-default sulla forma del dato (AC 1)
- [x] `apps/web/src/app/dashboard/page.tsx` -- mostra il ruolo e protegge la route server-side (senza sessione redirect/401, con sessione contenuto) -- dimostra l'AC 2 a livello app, non è l'enforcement RBAC del core (AC 1, 2)
- [x] `apps/web` (sign-up) -- verificato che l'auto-registrazione non confligge con l'assegnazione ruoli: nessuna cancellazione -- nessun utente nasce ADMIN/EDITOR
- [x] `packages/db/tests/`, `packages/auth/tests/` -- test: default `CLIENTE`, ruolo non scrivibile dal registro, guard senza sessione mai 200 (accettabile un client test di sessione invalida) -- copre AC 1, 2
- [x] Root -- `pnpm check-types`, `pnpm test`, `pnpm lint`, `pnpm build` verdi su tutti i package, CI esistente verde -- non-regressione

**Acceptance Criteria:**
- Given Better Auth configurato con adapter Prisma, when effettuo il login, then ottengo una sessione valida e il mio ruolo (Admin/Editor/Cliente) è disponibile
- Given nessuna sessione valida, when richiedo una risorsa protetta, then la richiesta è respinta (deny-by-default)

## Implementation Notes

- Agent: opencode-go / glm-5.3-flash (opencode).
- RED→GREEN confermato: i test iniziali fallivano per colonna `role` assente e modulo `roles.ts` inesistente.
- Colonna `user.role` `TEXT NOT NULL DEFAULT 'CLIENTE'`. Migration `20260905180753_user_role` creata con `--create-only`, SQL rivisto (`ALTER TABLE "user" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'CLIENTE'`), applicata; secondo `migrate dev` = "Already in sync". Client committato.
- Hardening in `packages/auth/src/index.ts`: `minPasswordLength: 8`, `rateLimit` window 60s / max 10, più le special rules native su `/sign-up/*` (3/10s). `requireEmailVerification: false` per scelta documentata, gate di release per Story 1.6.
- Tassonomia in `roles.ts` (re-export da `index`): `Role = "ADMIN" | "EDITOR" | "CLIENTE"`, `DEFAULT_ROLE = "CLIENTE"`, `parseRole` fail-fast (zod enum), `safeParseRole` per i guard.
- Guard dashboard: senza sessione redirect `/login` (preesistente, ora testato via `auth.api.getSession` senza cookie / con cookie invalido → null); sessione con ruolo fuori tassonomia → redirect.
- Sorpresa: 429 nei test di integrazione per le special rules (verificate in `better-auth/dist/api/rate-limiter`); un `x-forwarded-for` con UUID viene scartato dalla validazione IP e cade su `127.0.0.1`. Risolto con IPv4 validi e univoci per richiesta; la verifica esplicita del 429 è arrivata dalla code review.
- `User.id` non ha default nello schema (lo genera Better Auth): il test DB lo fornisce esplicitamente.
- Debiti in `deferred-work.md`: verifica email (gate Story 1.6); assegnazione/promozione ruoli senza endpoint (alla prima story che ne ha bisogno, probabile 1.5 o Epic 2+).
- Verifica finale pre-review: `check-types` 7/7, `lint` verde, `test` 19 test su 3 package, `build` 8/8.
- Altri file toccati: `pnpm-lock.yaml` (vitest per `@app/auth`), `archive-v6/sprint-status.yaml`, questo plan.
- Fonti: `archive-v6/epics.md` (Story 1.4), Spine AD-4 e Consistency Conventions, `rbac-matrix.md`, plan della story "Modello dati e invariante di pubblicazione" (pattern migration e test DB), better-auth.com/docs/plugins/admin (plugin non adottato).

## Plan Change Log

- 2026-09-05: Story implementata: colonna `user.role` + migration, hardening Better Auth (`minPasswordLength` 8, `rateLimit` esplicito, decisione `requireEmailVerification` documentata), tassonomia `Role` fail-fast, guard ruolo in dashboard, 12 nuovi test (6 auth + 4 ruoli TS + 2 ruoli DB; suite 19 su 3 package; 13 nuovi / 20 totali dopo la review). Voce hardening in `deferred-work.md` chiusa; debiti registrati (verifica email, assegnazione ruoli). Status → review.

## Review Triage Log

Code review adversariale 2026-09-05 (Blind Hunter + Edge Case Hunter + Acceptance Auditor). Base: delta non committato (`git diff HEAD` + file nuovi, esclusi client generato e lockfile). Auditor: PASS. 1 decision-needed, 4 patch, 3 defer, 3 dismiss (non dettagliati). Dopo le patch: `check-types` 7/7, `test` 20/20 (11 auth, incluso il 429), `lint` verdi.

- [Review][Decision→Patch] Rate limit bypassabile [packages/auth/src/index.ts:34-38] -- Better Auth 1.6.23 di default fida un singolo `x-forwarded-for` controllato dal client (`@better-auth/core/dist/utils/ip.mjs`): ruotandolo, brute-force illimitato su `/sign-in` e `/sign-up`; con XFF multi-valore `getIp` → null → bucket condiviso `no-trusted-ip|path` e 429 collettivi; `/get-session` rientrava nel max 10/60s. Decisione di Alessandro ("configura ora"): `advanced.ipAddress.trustedProxies: []` (nessun proxy, per-IP best-effort) e `rateLimit.customRules["/get-session"]: false`. CIDR reale del proxy al gate di release Story 1.6 (nota in `deferred-work.md`).
- [Review][Patch] Nessun test verificava il 429 [packages/auth/tests/auth.integration.test.ts:316-341] -- aggiunto test con stesso IP su 4 sign-up → `200,200,200,429`; commenti e voce `deferred-work.md` corretti.
- [Review][Patch] Secondo test DB quasi vacuo (solo `not ADMIN`/`not EDITOR`) [packages/db/tests/role.integration.test.ts:640-658] -- ora `toBe("CLIENTE")`, titolo e commento allineati.
- [Review][Patch] Conteggio test inesatto nel Change Log (10/18 invece di 12/19) [plan, Change Log] -- Change Log e Completion Notes corretti.
- [Review][Patch] IP di test random senza deduplica, flakiness 429 [packages/auth/tests/auth.integration.test.ts:317-324] -- contatore deterministico `10.0.x.y`.
- [Review][Defer] Storage del rate limit in-memory, per-processo e azzerato al riavvio [packages/auth/src/index.ts:34-38] -- default pre-esistente, accettabile a singola istanza dev; storage condiviso (`secondaryStorage`/modello dedicato) da valutare in Story 1.6 e comunque prima del multi-istanza.
- [Review][Defer] Guard `/dashboard` non esercitato a livello rotta [apps/web/src/app/dashboard/page.tsx:19-22] -- AC 2 coperto a livello libreria; il ramo `safeParseRole` → redirect è senza coverage, serve infra E2E: rivalidare in Story 1.5/Epic 2.
- [Review][Defer] Ruolo fuori tassonomia con sessione valida → loop login↔redirect senza feedback [apps/web/src/app/dashboard/page.tsx:19-22] -- raggiungibile solo da scritture esterne; meglio una 403/pagina di errore in Story 1.5+.

## Verification

**Commands:**
- `pnpm check-types` -- expected: verde su tutti i package
- `pnpm test` -- expected: verde (richiede Postgres reale e `DATABASE_URL`)
- `pnpm lint` -- expected: verde
- `pnpm build` -- expected: verde
- `prisma migrate dev` (secondo run) -- expected: "Already in sync"
