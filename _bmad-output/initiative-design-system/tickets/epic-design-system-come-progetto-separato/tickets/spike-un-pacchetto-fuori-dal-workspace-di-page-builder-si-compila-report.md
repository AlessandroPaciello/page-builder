---
type: spike-report
report_of: spike 1.1 dell'epica epic-design-system-come-progetto-separato (ticket senza file, in tickets.toml)
status: done
---

# Report — spike 1.1: un pacchetto fuori dal workspace di page-builder si compila con `link:` e Next 16?

Eseguito il 2026-12-06 su `develop` @ `348c57f`. Next 16.2.12 (Turbopack), Turborepo 2.x, pnpm 10.33.0, Node 22.23.1, TypeScript 6.

## Risposta

**Sì, `link:` regge**, con tre accorgimenti che stanno nel progetto `pds/` e in page-builder (sezione «Configurazione necessaria»). Nessun `transpilePackages`, nessun `outputFileTracingRoot`, nessuna modifica a `next.config.ts` serve finché `pds/` sta dentro la root del repo, che è la posizione decisa. L'alternativa `file:` o l'inclusione nei glob del workspace **non** serve.

Il rischio che lo spike doveva misurare era la cache di Turborepo, non la risoluzione: lì `link:` da solo dà **build stantie in silenzio**, e si corregge con `inputs` espliciti.

## Cosa è stato provato

Un workspace pnpm di prova, `pds-probe/`, alla root del repo (stessa posizione di `pds/`), fuori dai glob `apps/*` e `packages/*`, con `pnpm-workspace.yaml`, `package.json`, `turbo.json` e lockfile propri, `catalog:` proprio. Due pacchetti:

- `@probe/tokens`: esporta un `dist` (tsup, ESM + `.d.ts`) e un CSS, come `@penpot-ds/tokens`.
- `@probe/ui`: esporta i sorgenti TS (`"." : "./src/index.ts"`, componente client con `useState`), dipende da `@probe/tokens` (`workspace:*`) e da `clsx`, ha `react` in `peerDependencies` e in `devDependencies`, come `@penpot-ds/ui`.

`apps/web` li dichiara `"@probe/ui": "link:../../pds-probe/packages/ui"` (e `tokens`); una pagina `/probe` li usa; `packages/ui` ha un test temporaneo che renderizza `@probe/ui`. Tutto tolto a fine lavoro (albero pulito, lockfile identico).

## Esiti

| Verifica | Esito |
|---|---|
| Il workspace di prova da solo: `pnpm install`, `build`, `test` con il suo turbo | verde (serve `allowBuilds: esbuild` e `ignoreDeprecations: "6.0"`, vedi sotto) |
| `pnpm install` di page-builder con i `link:` | verde, symlink in `apps/web/node_modules/@probe/*` verso `pds-probe`; il lockfile registra `link:` |
| `next build` (Turbopack) con sorgenti TS e `dist` da `pds-probe`, **senza** `transpilePackages` | verde; il bundle contiene il codice del pacchetto e la dipendenza transitiva `@probe/tokens` |
| `output: "standalone"` | verde; `turbopack.root` e `outputFileTracingRoot` si inferiscono a `/workspaces/page-builder`; il codice del probe è nel bundle |
| `next dev`: modifica a un sorgente di `pds-probe`, poi a un `dist` ricompilato | Il watch di Turbopack segue il symlink e rende la modifica in meno di 3 s, in entrambi i casi |
| `vitest` in `packages/ui` che importa `@probe/ui` | **rosso** senza `resolve.dedupe`, verde con (vedi «Doppio React») |
| `turbo run build -F web` dopo una modifica a `pds-probe` | **cache hit stantio** senza `inputs`; corretto con `inputs` (vedi «Cache») |
| `pds-probe` senza i suoi `node_modules` (come nello stage Docker) | `next build` fallisce: `Can't resolve '@probe/tokens'`, `Can't resolve 'clsx'` |
| Pacchetto **fuori dal repo** (percorso assoluto) | `next build` fallisce con la config di default; con `turbopack.root` e `outputFileTracingRoot` su un antenato comune compila, ma lo standalone si sposta (`workspaces/page-builder/apps/web/server.js`) e il `CMD` del Dockerfile non vale più |

## Configurazione necessaria

1. **Cache di Turborepo (obbligatoria).** Turbo conosce solo i pacchetti del proprio workspace: una modifica a `pds/` non cambia l'hash di `web:build`, quindi un build stantio viene riusato. Rimedio provato, in `apps/web/turbo.json`:

   ```json
   {
     "extends": ["//"],
     "tasks": {
       "build": {
         "inputs": [
           "$TURBO_DEFAULT$", ".env*",
           "$TURBO_ROOT$/pds/packages/*/src/**",
           "$TURBO_ROOT$/pds/packages/*/package.json",
           "$TURBO_ROOT$/pds/packages/*/dist/**"
         ]
       }
     }
   }
   ```

   Provato in tre passi: modifica ai sorgenti → miss; nessuna modifica → hit; ricompilazione del `dist` → miss. Va replicato per ogni task di page-builder che legge `pds/` (almeno `build` e `check-types`; `test` ha già `cache: false`). La cache stantia è silenziosa: è il rischio principale e va coperto da un test o da un controllo in CI.

2. **Ordine dei build.** Turbo non sa che `pds/` va compilato prima: con pacchetti a `dist` (come `tokens`), `web` compila contro il `dist` che trova su disco. Serve un passo esplicito prima di `turbo run build` di page-builder (`pnpm --dir pds build`, o uno script di root `pds:build` richiamato da `build`). Nella prova, con il `dist` vecchio, `web` ha compilato `PROBE_TOKEN_V1` anche con i sorgenti a V2.

3. **Doppio React nei test.** `@probe/ui` ha il proprio `react` (devDependency di `pds/`): in vitest page-builder carica due copie (19.3.1 di `pds`, 19.2.8 di page-builder) e il componente con hook fallisce («Invalid hook call»). Rimedio provato: `resolve: { dedupe: ["react", "react-dom"] }` nella config vitest del consumatore. Il build di Next non ne soffre, perché l'app router fa l'alias di `react` alla sua copia, ma vale per ogni consumatore con vitest o Storybook (vite): `apps/storybook` va verificato nella 1.2.

4. **Install separato di `pds/`.** `pnpm install` della root non installa `pds/`, e `.dockerignore` esclude i `node_modules`: lo stage `deps` del Dockerfile e il job di CI devono eseguire un secondo `pnpm install --frozen-lockfile` in `pds/` (con la sua `package.json` e il suo `pnpm-lock.yaml` copiati nello stage `deps`) prima del build. Nello stage `builder` `COPY . .` porta già i sorgenti di `pds/`.

5. **Piccoli prerequisiti di `pds/`**: `allowBuilds: esbuild: true` nel suo `pnpm-workspace.yaml` (come la root); `ignoreDeprecations: "6.0"` nei tsconfig dei pacchetti che usano tsup con `--dts` (TS 6 rifiuta il `baseUrl` che tsup inietta).

## Alternative scartate

- **`file:`**: copia il pacchetto in `node_modules` invece di collegarlo, perde watch e dev; non provata perché `link:` regge.
- **`pds/` nei glob del workspace**: risolve cache, ordine dei build e doppio React da solo, ma rompe C5 (condivide `catalog:` e `@app/config`) e l'isolamento di R7; resta come ripiego se i punti 1–3 si rivelassero insostenibili in 1.2.
- **`pds/` fuori dal repo**: richiede `turbopack.root` e `outputFileTracingRoot` su un antenato comune e cambia il layout dello standalone; non serve e non è il caso, `pds/` sta alla root del repo.

## Cosa cambia per le story

Lo spike non fallisce: nessuna riscrittura delle epiche. Per la 1.2 (nasce `pds/` con `tokens`) e la 1.9 vanno inclusi nel «Done when»:

- `apps/web/turbo.json` (e gli altri consumatori) con gli `inputs` verso `pds/`;
- il passo di build di `pds/` prima di quello di page-builder, in locale, in CI e nel Dockerfile (stage `deps` e `builder`);
- `resolve.dedupe` per react in vitest e Storybook di page-builder.

Per l'epica 6 (page-builder passa al pacchetto pubblicato) questi punti spariscono con il `link:`: il pacchetto pubblicato è una normale dipendenza e la cache di turbo lo vede nel lockfile.
