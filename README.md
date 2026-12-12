# page-builder

Page builder end-to-end: design system generato dal catalogo Penpot, editor
pagine a blocchi (authoring drag-and-drop, versioning/publish/rollback) e render
pubblico by-slug, con RBAC, audit e integrazione commerce pluggable.

Il contratto vincolante dell'architettura è
[`ARCHITECTURE-SPINE.md`](https://github.com/AlessandroPaciello/page-builder-planning/blob/main/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md).

Planning, ticket e BMad stanno nel repo [`page-builder-planning`](https://github.com/AlessandroPaciello/page-builder-planning), che è anche la radice
del workspace: questo repo va clonato al suo interno come `page-builder/`.

Lo scaffold è stato generato con [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack).

## Stack

- **TypeScript** - For type safety and improved developer experience
- **Next.js** - Full-stack React framework
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **`@penpot-ds/ui`** - libreria componenti unica del design system, in `pds/packages/ui` (generata da Penpot); il chrome dell'editor è `@app/ui`
- **oRPC** - End-to-end type-safe APIs with OpenAPI integration
- **Prisma** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Authentication** - Better-Auth
- **Turborepo** - Optimized monorepo build system

## Getting Started

First, set up your environment variables:

```bash
cp apps/web/.env.example apps/web/.env
```

Then fill in `BETTER_AUTH_SECRET` (at least 32 characters — generate one with
`openssl rand -base64 32`). The other defaults work out of the box for local
development. These variables are validated at runtime, so the app will refuse to
start if any of them is missing or malformed.

Then install the dependencies:

```bash
pnpm install
pnpm pds:build
```

Il secondo comando installa e compila `pds/` (vedi sotto): `pnpm install` della
root non lo fa.

## Il progetto `pds/`

`pds/` è il design system come progetto a sé: workspace pnpm, lockfile,
`turbo.json`, catalogo e `tsconfig` di base propri, fuori dai glob della root.
Contiene `@penpot-ds/tokens` (tema), `@penpot-ds/ui` (componenti, `cn`, stili
base), `@penpot-ds/scripts` (pipeline e server MCP) e Storybook. page-builder è
un consumatore: usa `tokens` e `ui` con `link:` e si descrive nel campo `pds`
del proprio `package.json`.

- `pnpm pds:build` — dalla root: `pnpm install --frozen-lockfile` in `pds/` e `build` dei suoi pacchetti.
- Dentro `pds/`: `pnpm install`, `pnpm build`, `pnpm check-types`, `pnpm lint`, `pnpm test`, `pnpm storybook`. Senza `PDS_ROOT` lavorano su `pds/` stesso (il suo campo `pds` e `theme-gates.json`).
- Una dipendenza di `pds/` si aggiunge da dentro `pds/` e aggiorna `pds/pnpm-lock.yaml`.
- `bash scripts/check-pds-isolation.sh` — dalla root: copia `pds/` (file tracciati e nuovi non ignorati) in una cartella vuota fuori dal repo e lì esegue `install --frozen-lockfile`, `build`, `check-types`, `lint` e `test`. Fallisce se `pds/` dipende da page-builder. In CI è il job `pds-isolation`.

Gli script di root `check-types`, `lint` e `test` eseguono anche lo stesso
comando di `pds/` sul progetto `pds/` stesso (`PDS_ROOT` vuota). `storybook`,
`build-storybook` e l'ultimo passo di `test` (`pnpm --dir pds gates`: contrasto,
font, file `@generated`, configurazione, contratti e Storybook) girano con
`PDS_ROOT` su questo repo, o su quella già impostata.

Gli script di root `dev`, `dev:web`, `build`, `storybook`, `build-storybook`,
`check-types`, `lint` e `test` eseguono `pds:build` da soli. Un comando diretto
(per esempio `pnpm --filter web build`) non lo fa. Se `pds/` non è installato o
compilato, `scripts/check-pds.mjs` ferma `check-types`, `lint` e `build` di
`@app/ui` e `web` e chiede di eseguire `pnpm pds:build`; `dev` e `test` lanciati
direttamente non sono controllati. Il controllo non riconosce un `dist` vecchio:
dopo una modifica a `pds/packages/tokens` rilancia `pnpm pds:build`.

## Database Setup

This project uses PostgreSQL with Prisma.

1. Start the local PostgreSQL container (or point `DATABASE_URL` at your own instance):

```bash
pnpm run db:start
```

2. Apply the migrations to your database:

```bash
pnpm run db:migrate
```

Then, run the development server:

```bash
pnpm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the fullstack application.

## Penpot locale e server MCP

Il design system viene letto da un'istanza Penpot self-hosted tramite il suo server MCP. Serve solo per i comandi live di `pds/packages/scripts` e per usare Penpot da Claude Code o OpenCode: build, test e CI non ne dipendono.

**Setup (una volta sola):**

1. Avvia lo stack: `cd docker/penpot && docker compose up -d`. Penpot risponde su [http://localhost:9001](http://localhost:9001).
2. In Penpot vai su *Settings → Integrations → MCP server*, attivalo e copia il token personale. Se la voce non compare, ricarica con Ctrl+Shift+R.
3. Aggiungi il token al `.env` alla root (il file è ignorato da git):
   ```
   PENPOT_MCP_TOKEN=<token>
   ```
4. Installa [direnv](https://direnv.net) e fagli caricare il `.env` nelle shell aperte nel repo:
   ```bash
   sudo apt install direnv
   echo 'eval "$(direnv hook bash)"' >> ~/.bashrc && source ~/.bashrc
   echo dotenv > .envrc   # dalla root del repo; .envrc è ignorato da git
   direnv allow
   ```
   Entrando nel repo compare `direnv: loading .envrc … +PENPOT_MCP_TOKEN`.
5. Chiudi VS Code del tutto e riaprilo da quel terminale con `code .`. Claude Code non legge il `.env`: prende il token solo dall'ambiente in cui parte.
6. Nel file Penpot da leggere: *File → Plugins → MCP Server → Connect*.

`.mcp.json` (Claude Code) e `opencode.json` (OpenCode) sono già nel repo e contengono il token solo come variabile. Gli script leggono la stessa variabile. **Il token non va mai scritto in un file tracciato.**

`.mcp.json` registra anche il server `pds` (Story 2.24, stdio, `bash scripts/mcp-pds.sh`; lo stesso server è in `opencode.json` come `local`): legge Penpot con la stessa variabile e scrive i componenti solo in `pds/packages/ui/src/domains/<nome>/`: `<Comp>.styles.ts` e `<Comp>.stories.tsx` generati e, una volta sola se manca, lo scaffold di `<Comp>.tsx`, che poi è dello sviluppatore e non si tocca più. Lo script carica il `.env`, trova Node 22 e pnpm, imposta `PDS_ROOT` su questo repo se manca e lancia `pnpm --silent --dir pds/packages/scripts pds`. Dopo una modifica di `pds/packages/scripts/src`: `/mcp` → `pds` → reconnect. Dettagli: [pds/packages/scripts/src/adapters/mcp/README.md](pds/packages/scripts/src/adapters/mcp/README.md).

**Dopo aver rigenerato il token:** quello vecchio smette di funzionare e il plugin si scollega. Aggiorna il `.env`, riconnetti il plugin (passo 6), poi chiudi VS Code e riaprilo da un terminale nuovo con `direnv reload && code .`.

Direnv carica tutto il `.env`. Per isolare il token, mettilo in `.env.penpot` (anche questo ignorato) e scrivi `dotenv .env.penpot` nel `.envrc`. Senza direnv basta `export PENPOT_MCP_TOKEN=...` nella shell o in `~/.bashrc`.

Variabili ed errori degli script: [pds/packages/scripts/README.md](pds/packages/scripts/README.md#connessione-a-penpot).

## La UI: design system ed editor

La libreria componenti è una sola (AD-3/AD-11); il chrome dell'editor sta nel
progetto che lo usa.

| Import | Cartella | Chi ci scrive | Cosa contiene |
| --- | --- | --- | --- |
| `@penpot-ds/ui` | `pds/packages/ui/src/domains/` | il **generatore** | componenti derivati dal catalogo Penpot (dalla Story 2.4) |
| `@app/ui/editor` | `packages/ui/src/editor/` | **a mano** | il chrome dell'editor page-builder |

**Regola di confine assoluta:** il design system non conosce il dominio
page-builder: non importa mai da `editor/` né da `@app/*`. La dipendenza va solo
nel verso opposto, ed è difesa da un check bloccante:

```bash
pnpm --dir pds lint    # pds/packages/ui/scripts/check-boundaries.mjs
```

Gli stili di base stanno in `pds/packages/ui/src/styles/globals.css`;
`packages/ui/src/styles/globals.css` li importa e aggiunge i `@source` di
`apps/` e di `editor/`. I valori dei gate del tema e di Storybook di
page-builder stanno in `packages/ui/theme-gates.json`.

```tsx
import { Button } from "@app/ui/editor";
```

## Struttura

```
page-builder/
├── apps/
│   └── web/         # unico adapter inbound (Next.js App Router)
├── packages/
│   ├── ui/          # @app/ui — chrome dell'editor
│   ├── api/         # router oRPC
│   ├── auth/        # configurazione Better Auth
│   ├── config/      # tsconfig condivisi
│   ├── contracts/   # contratti dei componenti
│   ├── db/          # schema Prisma e client
│   ├── domain/      # dominio e casi d'uso
│   └── env/         # validazione env (server + client)
└── pds/             # design system, progetto a sé
    ├── apps/
    │   └── storybook/
    └── packages/
        ├── scripts/ # @penpot-ds/scripts — pipeline e server MCP
        ├── tokens/  # @penpot-ds/tokens — tema generato da Penpot
        └── ui/      # @penpot-ds/ui — componenti generati
```

## Available Scripts

- `pnpm run dev`: Start all applications in development mode
- `pnpm run build`: Build all applications
- `pnpm run storybook`: Storybook (design system ed editor) su http://localhost:6006. Si avvia con `pnpm storybook`, non con `pnpm dev`
- `pnpm run build-storybook`: Build statico di Storybook
- `pnpm run pds:build`: Installa e compila `pds/`
- `pnpm run dev:web`: Start only the web application
- `pnpm run check-types`: Check TypeScript types across all apps
- `pnpm run lint`: Run the blocking checks (page-builder e design system)
- `pnpm run db:push`: **disabilitato** — `prisma db push` eliminerebbe l'indice parziale AD-7 (`page_version_published_unique`), che vive solo nel SQL della migration; usa `db:migrate`
- `pnpm run db:generate`: Generate database client/types
- `pnpm run db:migrate`: Run database migrations
- `pnpm run db:studio`: Open database studio UI

## Controllo dei segreti

Il repo è privato su piano Free: il secret scanning e la push protection di GitHub
non ci sono. Il controllo è [gitleaks](https://github.com/gitleaks/gitleaks), in due punti:

- **CI (il gate)**: il job `secrets` di `.github/workflows/ci.yml` scansiona i commit
  della PR o del push (tutta la storia se il range non c'è). Se trova qualcosa, è rosso.
- **pre-commit (aiuto locale)**: `pnpm install` installa con [lefthook](https://lefthook.dev)
  l'hook di `lefthook.yml`, che esegue `gitleaks git --staged` sulle modifiche in stage e
  blocca il commit se trova un segreto. Se gitleaks non è nel PATH, l'hook avvisa e lascia
  passare: il gate resta la CI.

**Installare gitleaks** (la CI usa la 8.30.1): `brew install gitleaks`, oppure il binario
dalle [release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) verificato con
`gitleaks_8.30.1_checksums.txt` (`sha256sum -c --ignore-missing`) e messo nel PATH.
Il devcontainer (`.devcontainer/`) non lo installa: va installato a mano in ogni ambiente dove si lavora.

**Se trova un segreto vero**: non committarlo. Toglilo, mettilo nel `.env` (non
committato) e, se era già stato pushato, revocalo: riscrivere la storia non basta.

**Falso positivo**:

- un caso singolo va in `.gitleaksignore`, con l'impronta `commit:file:regola:riga`
  presa dal campo `Fingerprint` di `gitleaks git --redact -f json` (in stage l'impronta
  è `file:regola:riga`) e un commento che dice perché non è un segreto;
- un file generato che dà sempre falsi positivi va nell'allowlist per percorso di
  `.gitleaks.toml`, con il commento sul perché;
- `git commit --no-verify` salta l'hook: solo come eccezione, mai come abitudine. La CI
  lo segnalerà comunque.

## Deploy (release)

L'app è deployabile come **immagine Docker standalone** (Next `output: standalone`,
Story 1.6): l'ordinamento `postgres → migrate → app` è garantito dal compose di
release, non da script nell'app.

### Build dell'immagine

```bash
docker build --target runner \
  --build-arg NEXT_PUBLIC_SERVER_URL=https://app.example.com \
  -t page-builder-app:latest .
```

Due target nello stesso `Dockerfile`:

- **`runner`** — solo l'output standalone (`apps/web/.next/standalone` + `.next/static`),
  utente non-root. Entrypoint: `node apps/web/server.js`. **Non contiene** CLI
  Prisma né file di migration (il file-tracing di Next non li include).
- **`migrator`** — workspace completo con i `node_modules` reali; esegue
  `prisma migrate deploy` e termina a exit 0.

### Avvio con compose di release

```bash
docker build --target migrator --build-arg NEXT_PUBLIC_SERVER_URL=... -t page-builder-migrate:latest .
docker compose -f docker-compose.release.yml up -d --wait app
```

Ordinamento fail-closed: `postgres` (healthcheck `pg_isready`) → `migrate`
(`service_completed_successfully`, `restart: "no"`) → `app`. Se le migration
falliscono, **l'app non parte mai**. Il secondo `migrate deploy` su DB già
applicato è un no-op (idempotente).

> ⚠️ **Mai `docker compose down -v` contro un ambiente di release reale**: cancella
> il volume `release_postgres_data`, cioè il database di produzione. Il `-v` è
> usato solo nel teardown della CI (Postgres effimero su un DB di test).

Le variabili di release si definiscono in un file `.env` alla root del repo
(leggibile da compose, **non committato**) — vedi `apps/web/.env.example`:

| Variabile | Tempo | Note |
| --- | --- | --- |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | runtime | credenziali del DB di release (mai credenziali di dev) |
| `DATABASE_URL` | runtime | derivata da `POSTGRES_*` nel compose |
| `BETTER_AUTH_SECRET` | runtime | min 32 caratteri (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL`, `CORS_ORIGIN` | runtime | URL pubblici dell'app |
| `NEXT_PUBLIC_SERVER_URL` | **build** | sostituita nel bundle client a build time: cambia per-**build** — ricostruire l'immagine per cambiarla (build-arg) |
| `TRUSTED_PROXIES` | runtime | CIDR dei proxy fidati per Better Auth; default del compose: `172.28.0.0/16` (subnet dichiarata della rete compose). Override per topologie con reverse proxy esterno |
| `REQUIRE_EMAIL_VERIFICATION` | runtime | default `false`; se `true`, utenti con email non verificata non autenticano e il link di verifica va su stdout (provider stub) |

Nessun `.env` viene committato o copiato nell'immagine: in container le
variabili arrivano solo da `environment` (la validazione t3-env a runtime passa
con il solo env).

### Limitazioni documentate (decisioni, non omissioni)

- **Rate limit Better Auth in-memory** (window 60s / max 10): per il compose
  release **single-instance** è accettabile; i contatori si azzerano a ogni
  restart e sono per-processo: diventano un problema solo alla prima topology
  **multi-istanza** — lì serve storage condiviso (DB/Redis), non prima.
- **Verifica email disattivata di default** (`REQUIRE_EMAIL_VERIFICATION=false`):
  l'attivazione è una decisione di rilascio (flag env, mai hard-coded); con lo
  stub il link di verifica finisce su stdout, un provider email reale è
  rimandato alla prima topologia che lo richiede.
- **Logging**: log su stdout (default di Next/Prisma), nessun catch-all
  silenzioso; lo stack di osservabilità è Deferred.
