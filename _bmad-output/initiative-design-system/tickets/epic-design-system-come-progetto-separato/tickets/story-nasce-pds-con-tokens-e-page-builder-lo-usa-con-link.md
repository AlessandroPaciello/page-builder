---
id: 2
type: story
title: "Nasce pds/ con tokens e page-builder lo usa con link:"
parent: epic-design-system-come-progetto-separato
covers: [R7, R8]
after: [1]
hitl: false
risk: medium
refined: true
---

# Nasce pds/ con tokens e page-builder lo usa con link:

## Description

Crea `pds/` alla root del repo, un progetto con workspace pnpm, lockfile e `turbo.json` propri, e vi sposta `packages/tokens`. page-builder lo usa con `link:`, con gli stessi nomi `@penpot-ds/*`, e resta verde in locale, in CI e nell'immagine Docker. È il primo spostamento dell'epica: prova in piccolo ciò che la 1.9 farà con scripts, domini e Storybook, con i tre accorgimenti dello spike 1.1.

## Requirements

Verify: in page-builder `pnpm build`, `pnpm test` e `pnpm check-types` passano; `pnpm install` dentro `pds/` installa senza toccare il lockfile della root.

1. **`pds/` è un progetto a sé** (R7)
   **Given** `pds/` con `packages/tokens` spostato lì, fuori dai glob del workspace della root
   **When** in `pds/` si esegue `pnpm install --frozen-lockfile`, poi `pnpm build`, `pnpm check-types`, `pnpm lint` e `pnpm test`
   **Then** tutto passa e `pnpm-lock.yaml` della root non cambia
   **And** `pds/` non dichiara `catalog:` né `@app/config` della root: ha il suo catalogo e il suo `tsconfig` di base
   **And** dopo lo spostamento `packages/tokens` non esiste più

2. **page-builder usa i token con `link:`** (R8)
   **Given** il repo pulito, con `pds/` installato e compilato
   **When** dalla root si esegue `pnpm install --frozen-lockfile`, poi `pnpm build`, `pnpm test`, `pnpm check-types` e `pnpm lint`
   **Then** tutto passa, `@penpot-ds/tokens` è dichiarato con `link:` e il lockfile della root lo registra come tale
   **And** nel commit dello spostamento git mostra i file di `tokens` come rinomine al 100%: nessun file generato cambia di contenuto

3. **`pds/` si compila prima di page-builder, ovunque** (R8)
   **Given** un clone senza `node_modules` né `dist` in `pds/`
   **When** si segue il comando documentato per costruire page-builder, in locale e nel job CI `ci`, e si esegue `docker build` del Dockerfile
   **Then** il build di `pds/` (con il suo `pnpm install`) precede ogni passo di page-builder che legge `pds/`: `check-types`, `lint`, `build` e `build-storybook`
   **And** l'immagine `runner` e quella `migrator` si costruiscono, e l'app risponde 200 nello smoke test del compose
   **And** se `pds/` non è installato o il suo `dist` manca, il passo fallisce con un errore e page-builder non si compila (il caso del `dist` vecchio lo copre il criterio 4)

4. **La cache di turbo non serve build stantie** (R8)
   **Given** un'esecuzione di `build` e `check-types` di page-builder già in cache
   **When** si cambia un file sotto `pds/packages/tokens` (un sorgente, il `package.json` o il `dist`) e si rilancia
   **Then** i task dei pacchetti che leggono `pds/` (almeno `web` build e check-types, `ui` check-types e lint, `storybook` build e check-types) sono un miss e riflettono la modifica
   **And** senza modifiche la seconda esecuzione è un hit

5. **`extract_theme` scrive ancora nel posto giusto** (R8)
   **Given** i token in `pds/packages/tokens/src` e `packages/scripts` ancora in page-builder
   **When** `extract_theme` scrive il tema, e la verifica dei file generati li classifica
   **Then** i file vanno sotto `pds/packages/tokens/src`, riconosciuti come file del tema, e i test di `packages/scripts` passano
   **And** non resta nel codice di `packages/scripts` nessun riferimento a `packages/tokens/`

6. **Storybook costruisce con i token in `pds/`** (R8)
   **Given** `apps/storybook` che legge il tema attraverso `packages/ui` e il `link:`
   **When** si esegue `pnpm --filter storybook build-storybook` e il suo `test`
   **Then** la build passa e le story usano il CSS del tema di `pds/`

## Boundaries

- Fuori: `packages/scripts`, `packages/ui/src/domains` e `apps/storybook` restano in page-builder fino alla 1.9. Qui solo `scripts` cambia, nei percorsi che puntano ai token (criterio 5).
- R7 qui è solo in parte: il progetto esiste e passa install, build, check-types, lint e test; la prova di isolamento in una cartella vuota fuori dal repo, in CI, è della 1.10.
- Fuori: il campo `pds` del `package.json` e la configurazione dei percorsi (1.3, 1.4); la verifica di isolamento in CI (1.10).
- Must not change: i nomi `@penpot-ds/*`, il namespace plugin data `pagebuilder`, il contenuto dei file di token generati.
- Must not change: i test di `packages/ui` che leggono il tema e i font attraverso `@penpot-ds/tokens` restano verdi senza cambiare le asserzioni.

## References

- parent — _bmad-output/initiative-design-system/tickets/epic-design-system-come-progetto-separato/epic-design-system-come-progetto-separato.md, sections Requirements R7 R8, Constraints C5, Notes
- spike — _bmad-output/initiative-design-system/tickets/epic-design-system-come-progetto-separato/tickets/spike-un-pacchetto-fuori-dal-workspace-di-page-builder-si-compila-report.md, section Configurazione necessaria
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Notes (`pds/` alla root, workspace proprio)

## Notes

- Decision: 2026-12-06 — la 1.2 si rifinisce con page-builder 2.46 e 2.54 ancora in backlog; il perimetro di ciò che si sposta si riconferma quando si chiudono (la 2.46 tocca `pds`).
- Waits on page-builder 2.46 e 2.54 because: cambiano ciò che si sposta. Si costruisce dopo che sono chiuse; vale la nota dell'epica, che non sta in `after` perché è un'altra iniziativa.
- Prerequisiti di `pds/` dallo spike: `allowBuilds: esbuild` nel suo `pnpm-workspace.yaml`; `ignoreDeprecations: "6.0"` nei `tsconfig` dei pacchetti che usano tsup con `--dts` (quello di tokens ce l'ha già). Il criterio 1 li prova con la build.
- Dal codice: oggi solo `packages/ui` dipende da `@penpot-ds/tokens` (`workspace:*`), e `tokens` esporta CSS e `src`; il `dist` serve solo all'export `.`. Dopo lo spostamento, `packages/scripts` ha il percorso `packages/tokens/src` scritto in `paths.ts`, `write-theme.ts`, `generated-files.ts` e nella descrizione degli strumenti: da qui il criterio 5. Il controllo dei confini di tokens (`scripts/check-boundaries.mjs`) si sposta con il pacchetto e il suo `lint` passa a `pds/`.
- Dal codice: Docker `.dockerignore` esclude `node_modules` e `dist`, e lo stage `deps` copia i manifest uno a uno: servono quelli di `pds/` e un secondo `pnpm install`; lo stage `builder` compila `pds/` prima di `turbo run build`. Il Dockerfile oggi copia `packages/tokens/package.json`, che non esiste più.
- Decision: 2026-12-06 — `resolve.dedupe` per `react` e `react-dom` (accorgimento 3 dello spike) non entra in questa story. Nella 1.2 si sposta solo `tokens`, che non ha `react` (dipende solo da `@fontsource/inter`): non c'è una seconda copia di React da deduplicare e il criterio non sarebbe dimostrabile. Entra nella 1.9, quando si sposta `packages/ui/src/domains` e Storybook; lì va provato con Storybook, che lo spike non ha provato. Confermato dall'utente ("procedi" sulla proposta).
- Decision: 2026-12-06 — il testo di `pds-design` e `pds-code` che cita `packages/tokens/src` non si aggiorna qui: le skill sono dell'epica 3 (R9) e dicono già percorsi di page-builder. Confermato dall'utente ("procedi" sulla proposta).
- Decision: 2026-12-06 — un solo script di root costruisce `pds/` (con il suo `pnpm install`) ed è richiamato da `build` e `check-types` della root, dalla CI e dal Dockerfile; così un solo comando vale ovunque.
- Open question: gli `inputs` di turbo vanno nei task della root o in un `turbo.json` per pacchetto (come nello spike per `apps/web`)? Si decide alla build; i criteri lo provano in entrambi i casi.
- Rischio `medium`: se sbaglia, page-builder resta rosso o serve build stantie in silenzio, ma `pds/` è nuovo e si torna indietro con un revert; l'impatto sul prodotto è nullo.
- Check oltre i criteri: aprire `storybook dev` e vedere il tema renderizzato, perché `build-storybook` non prova il server di sviluppo di vite con un `link:` fuori dal pacchetto.
