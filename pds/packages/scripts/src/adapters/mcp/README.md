# Server MCP `pds` (Story 2.24)

L'adattatore MCP: registra gli otto strumenti (`server.ts`, `tools.ts`) e collega ognuno al suo caso d'uso in `src/app`; sotto ci sono il nucleo puro (`src/core`) e le porte (`src/app/ports.ts`). Il processo parte da `src/main.ts`. Gira su stdio, registrato in `.mcp.json` alla root del repo:

```json
"pds": { "type": "stdio", "command": "bash", "args": ["scripts/mcp-pds.sh"] }
```

`scripts/mcp-pds.sh` è l'avviatore: serve a far partire il server anche da client che non caricano la shell dell'utente (OpenChamber, app grafiche). Carica il `.env` come fa direnv, trova Node 22 e pnpm (nvm, fnm, volta, `~/.local/share/pnpm`), entra nella root del repo, imposta `PDS_ROOT` su quella root se manca e lancia `pnpm --silent --dir pds/packages/scripts pds`; senza pnpm esce con un messaggio su stderr. La stessa registrazione è in `opencode.json` (server `pds`, `type: "local"`).

Il processo MCP eredita l'ambiente in cui parte il client: servono **Node 22** (`.nvmrc` = 22.23.1, `engines` `>=22.13.0 <23` nel `package.json` alla root) e `PENPOT_MCP_TOKEN` (direnv, vedi il [README alla root](../../../../../../README.md#penpot-locale-e-server-mcp)). Lo script li procura se il client non li ha passati.

`--silent` serve: lo stdout è il canale del protocollo e il banner di `pnpm` lo sporcherebbe. Il server non stampa niente su stdout; gli errori di avvio vanno su stderr. Penpot si raggiunge con le stesse variabili di `theme --live` (`PENPOT_MCP_URL`, `PENPOT_MCP_TOKEN`, vedi [README del package](../../../README.md#connessione-a-penpot)).

**Dopo una modifica del nucleo o del server, riavvialo:** nella sessione di Claude Code `/mcp` → `pds` → reconnect. Il processo carica il codice una volta sola.

## Root e configurazione (Story 1.3)

**Root.** Il server lavora su una sola root, decisa all'avvio: la variabile d'ambiente facoltativa `PDS_ROOT` (percorso assoluto di una cartella esistente); assente o vuota, la root di `pds/`. `scripts/mcp-pds.sh` di page-builder la imposta sulla root del repo. Un valore relativo, inesistente o che è un file ferma l'avvio con un messaggio su stderr. È un valore di macchina: si può mettere nel `.env`. Precedenza in `scripts/mcp-pds.sh`: il valore non vuoto passato da chi lancia (il client MCP) vince; senza, vale la riga `PDS_ROOT` del `.env`; se manca o è vuota anche quella, la root del repo. Dopo averla cambiata, riavvia il server.

**Configurazione.** Il campo `pds` del `package.json` della root è la fonte unica, validata con zod (`src/core/config.ts`; il file lo legge `src/adapters/project/config.ts`). Non c'è nessun default. Si rilegge a ogni chiamata che ne ha bisogno: una modifica si vede senza riavvio.

| Chiave | Valore | Obbligatoria |
|---|---|---|
| `tokens_dir` | percorso: i file del tema | sì |
| `ui_components_dir` | percorso: le cartelle dei componenti | sì |
| `contracts_dir` | percorso: la cartella del pacchetto dei contratti | sì |
| `scan_dirs` | lista non vuota di percorsi: le radici scansionate | sì |
| `contracts_package` | nome del package dei contratti | sì |
| `tokens_package` | nome del package dei token | sì |
| `ui_package` | nome del package UI | sì |
| `storybook_command` | comando che avvia Storybook | sì |
| `cn_import` | specifier da cui lo scaffold importa `cn` | sì |
| `variants_import` | specifier da cui `styles.ts` importa `cva` | sì |
| `story_types_import` | specifier da cui le story importano `Meta` e `StoryObj` | sì |
| `theme_gates` | percorso: il [file dei valori dei gate del tema](#i-valori-dei-gate-del-tema-story-18) | sì |
| `a11y_baseline` | percorso: la baseline di accessibilità | no |

**Convenzione di import (Story 1.6).** `cn_import`, `variants_import` e `story_types_import` sono specifier (percorso relativo, alias o package), scritti tali e quali nell'import: un relativo si risolve dalla cartella del componente, `<ui_components_dir>/<name>/`, quindi la profondità sta nel valore (qui `../../lib/utils`, `class-variance-authority`, `@storybook/react`). I nomi importati restano `cn`, `cva`, `Meta`, `StoryObj`. Cambiarli aggiorna `styles.ts` e le story alla rigenerazione; un `<Comp>.tsx` esistente non si riscrive.

I percorsi sono relativi alla root e non ne escono (niente percorsi assoluti né `..`); le stringhe non sono vuote. Una chiave mancante, sconosciuta o con un valore errato è un errore che la nomina, e gli errori arrivano tutti insieme.

**Chi la usa.** `read_config` restituisce i valori come scritti; gli altri li normalizzano dove li usano (`src/core/dirs.ts`: `./a/b/` vale `a/b`).

| Chiave | Usata da |
|---|---|
| `tokens_dir` | `extract_theme` (dove scrive); livello 3 (quali file si rigenerano con `extract_theme`) |
| `ui_components_dir` | `verify_component`, `build_order`, `generate_component` |
| `cn_import`, `variants_import`, `story_types_import` | `generate_component` (gli import dei file generati) |
| `contracts_dir`, `contracts_package` | `verify_component`, `build_order`, `generate_component`, `group_variants` (il pacchetto dei contratti) |
| `scan_dirs` | livello 3 (le radici scansionate) |

`verify_component`, `build_order`, `generate_component`, `extract_theme` e `group_variants` la leggono prima di toccare Penpot: con un campo `pds` errato rispondono `isError` e non scrivono niente. `describe_component` e `tokens_from_css` non usano la configurazione e funzionano lo stesso. Le altre chiavi, per ora, le espone solo `read_config`.

## I valori dei gate del tema (Story 1.8)

`theme_gates` indica un JSON del progetto: i gate di contrasto e dei font (`pds/packages/ui/src/styles`) e Storybook tengono le regole e leggono da lì i valori; il tema che controllano è quello di `tokens_dir` della stessa root. Il server `pds` valida solo il percorso: il file lo legge e lo valida `pds/packages/ui/src/styles/theme-gates.ts`, con la root `PDS_ROOT` o, se assente, il primo antenato della cartella corrente con il campo `pds`.

| Chiave | Valore |
|---|---|
| `roles` | i ruoli di cui il tema deve avere la coppia `X`/`X-foreground` (`background` = `background`/`foreground`); non vuota |
| `contrast_floors` | le eccezioni al pavimento 4.5:1, per ruolo; mai sotto 3 |
| `contrast_pairs` | `{ foreground, surfaces[] }`: colori di testo da tenere a 4.5:1 anche su superfici che non sono la loro coppia |
| `theme_variants` | i file di `themes/` che il tema deve avere (il contrasto si controlla su tutti quelli presenti) |
| `font_families` | le famiglie che il tema deve usare |
| `stories` | i glob delle story, relativi alla root; non vuota |
| `stylesheet` | il CSS che Storybook carica in ogni story, relativo alla root |

Tutte le chiavi sono obbligatorie. Un file mancante, non JSON, con una chiave sconosciuta o un valore errato rende rosso il gate, con il nome del file e della chiave. Ogni glob di `stories` ha il suo smoke gate, `stories.smoke.test.tsx` accanto alla cartella delle story, con gli stessi ambiti (`import.meta.glob` non accetta variabili): lo controlla `pds/apps/storybook/.storybook/main.test.ts`.

## Il pacchetto dei contratti (Story 1.5)

pds non conosce nessun pacchetto per nome: `src/adapters/project/contracts.ts` carica quello in `<root>/<contracts_dir>`. Il pacchetto deve:

- avere un `package.json` il cui `name` è `contracts_package`;
- avere la voce `"."` in `exports` (stringa, o condizioni `import`/`node`/`default`). I sorgenti TypeScript si importano così come sono: il server gira con `tsx`;
- esportare tre oggetti: `COMPONENT_CONTRACTS` (nome → contratto), `SECTION_DEFINITIONS` (nome → sezione) e `RENDERING_AXES` (contratto → assi di rendering). Senza sezioni o assi, un oggetto vuoto. La forma è quella di `src/core/contract.ts` e `src/core/rendering.ts`.

Una cartella senza `package.json`, un nome diverso, un pacchetto senza `exports` o che lancia all'importazione e un export mancante sono un `isError` che nomina la chiave o l'export; non si scrive né su disco né su Penpot. Lo ricevono `verify_component`, `build_order`, `generate_component` e `group_variants`; gli altri strumenti non caricano i contratti. Il server verifica la presenza dei tre export, non la forma di ogni voce.

**Dopo una modifica dei contratti serve il reconnect** (`/mcp` → `pds` → reconnect): Node tiene in cache i moduli importati.

## Strumenti

| Strumento | Ingresso | Uscita | Scrive |
|---|---|---|---|
| `read_config` | nessuno | `{ root, config }` | no |
| `describe_component` | `{ name }` | la `Lettura` | no |
| `verify_component` | `{ name }` | `{ findings }` (`existingTsx` letto dal disco) | no |
| `build_order` | `{ names[] }` | `{ order, findings }` | no |
| `generate_component` | `{ name }` | `{ changes, findings, suggestions, written }` | sì, solo in `<ui_components_dir>/<name>/` |
| `tokens_from_css` | `{ css }` | `{ sets, themes, warnings }` | no |
| `extract_theme` | `{ fonts? }` | `{ written, packages }` | sì, solo in `<tokens_dir>/` |
| `group_variants` | `{ component }` | `{ outcome, component, container?, axes, cells }` | sì, solo su Penpot (le celle → un container di varianti) |

`name` è il nome del contratto (`badge`, `badge@1`) o di una sezione (`carousel`), oppure del layer in Penpot, come in `readComponent`. Ingressi e uscite sono schemi zod (`tools.ts`); l'uscita arriva sia come `structuredContent` sia come testo JSON.

## Regole

- **Iniezione.** `createPdsServer({ penpot, project, contracts, generate? })` riceve le tre porte di `src/app/ports.ts` e non importa gli altri adattatori (regola `adapters` di `check-boundaries.mjs`); `generate` è il seam dei test. Solo `src/main.ts` lega gli adattatori veri e la root del progetto (`PDS_ROOT`, altrimenti `PATHS.repoRoot`). Le sezioni arrivano a `verify_component`, `build_order` e `generate_component`, così una lettura di sezione ha lo stesso nome-cartella del contratto.
- **Nessuno stato.** Ogni chiamata rilegge da Penpot il catalogo token (tutti i set più i temi) e i componenti. Dal catalogo: `tokenTypeOf` (nome → tipo) e `scale` (`scaleFromThemeCss(generateTheme(baseCatalog(catalog)).css)`) — solo la base, perché le varianti ripetono i nomi dei token.
- **Una sola scrittura su Penpot** (`group_variants`, Story 2.36). L'adattatore legge le celle (`readVariantCells`, che non scrive), il nucleo decide (`planGroupVariants`: matrice dal contratto, nomi completi; un nome incompleto, un valore fuori contratto, una cella doppia o senza cella di partenza sono rifiutati, le combinazioni non disegnate una nota `notDrawn`) e solo allora la scrittura parte. Con `write: false` — `già raggruppato` o `singolo` — Penpot non si tocca: la chiamata è idempotente. Non si scrivono plugin data `pagebuilder` (li scrive `pds-code`) né token. Gli altri strumenti leggono soltanto, e gli esiti del nucleo tornano così come sono.
- **`generated`** = le cartelle di `ui_components_dir` con un `<Comp>.styles.ts` che ha il marker `@generated` (`src/adapters/project/generated-files.ts`).
- **Scrittura** (`src/adapters/project/write-changes.ts`). Si applicano solo i `Change` del nucleo. Prima si controllano tutti, poi si scrive: un path assoluto, con `..`/`.`/segmenti vuoti, fuori da `<ui_components_dir>/<name>/` o che esce attraverso un symlink è un errore e non si scrive nessun file; `crea` su un file che esiste è un errore; `aggiorna` ed `elimina` toccano solo un file con marker. Con un blocco o una domanda aperta non si scrive niente (`written: []`). Il `<Comp>.tsx` dello sviluppatore non si tocca mai.
- **Scrittura del tema** (`src/adapters/project/write-theme.ts`, Story 2.26). `extract_theme` scrive in `tokens_dir` con le stesse regole (path confinato, niente symlink, sovrascrive solo file con il marker).
- **Errori.** Ingresso non valido (schema zod), errore dell'adattatore, del nucleo o della scrittura → risultato MCP `isError` con il messaggio. Il processo non cade.

## Livello 3: file `@generated`

La regola sta in `src/core/generated-files.ts`, la scansione in `src/adapters/project/generated-files.ts`. `checkGeneratedFiles(root, config)` scorre i `.ts`/`.tsx`/`.css` delle radici di `scan_dirs` (esclusi `node_modules`, `dist`, `.next`, `storybook-static`; i symlink non si seguono; una radice inesistente si salta, radici sovrapposte non ripetono i rilievi). Per ogni file con il marker di pds: hash che non torna → blocco che nomina il file; `GENERATOR_VERSION` diversa con l'hash giusto → avviso. Il comando di rigenerazione citato dipende dal file: `extract_theme` per i file sotto `tokens_dir` (il tema), `generate_component` per gli altri. Gira in CI come test di vitest sul repo vero con il campo `pds` committato (`tests/adapters/project/generated-files.test.ts`, nessun blocco ammesso), insieme al suo rosso/verde su una cartella temporanea.

## Test (livello 2)

`tests/app/`: un file per strumento, con le porte in memoria di `tests/fixtures/memory-ports.ts` (niente disco, rete né server MCP).

`tests/adapters/mcp/server.test.ts`: il server in memoria (`InMemoryTransport`) con un adattatore finto costruito dalle `Lettura` di `tests/fixtures/components.ts` e un catalogo token scritto a mano. Ogni strumento ha un test verde e uno d'ingresso rifiutato; `generate_component` scrive in una root temporanea. Il seam `generate` (un nucleo finto) prova i path rifiutati. Per `group_variants` il finto Penpot applica il piano del nucleo a una lettura di celle scritta a mano, e conta le scritture: un nome incompleto o una cella di partenza mancante ferma tutto prima. `tests/adapters/project/write-changes.test.ts` prova i limiti dei path uno per uno. `tests/adapters/project/contracts.test.ts` prova il caricamento con un pacchetto temporaneo dal nome diverso, i suoi errori e il campo `pds` committato.

## Prova a mano

Handshake su stdio (dalla root del repo, Node 22):

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"t","version":"0"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  | pnpm --silent --dir pds/packages/scripts pds
```

Lo stdout contiene solo le due risposte JSON-RPC, con gli otto strumenti. Con Penpot collegato, `describe_component {"name":"badge"}` restituisce la `Lettura` di Badge; `group_variants {"component":"chip"}` raggruppa le celle della Chip (o risponde `già raggruppato`).
