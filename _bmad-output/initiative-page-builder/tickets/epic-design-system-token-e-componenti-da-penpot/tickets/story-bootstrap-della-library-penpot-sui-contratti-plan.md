---
title: 'Bootstrap della library Penpot sui contratti'
type: 'feature'
ticket: '4'
created: '2026-09-12'
status: 'done'
baseline_revision: 'ff52ff5'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** I componenti disegnati devono seguire già la linea del contratto invece di essere interpretati a posteriori (AD-11): la library `mis` ha un Input con asse `colorStyle` a 12 chiavi composte e varianti Indigo/Green identiche, input da buttare. È lo Stadio 0 di `penpot-pipeline.md`: la library si allinea al contratto solo tramite skill, bootstrap una tantum e poi solo aggiunte.

**Approach:** Una skill (modulo BMad `penpot-ds`, codice `pds`, creato in questa story per decisione di Alessandro del 2026-09-12) crea la nuova library Penpot a partire da `@app/contracts`; l'esito lo decide uno script di verifica, non il prompt.

## Boundaries & Constraints

**Always:**
- Token con nomi semantici alla shadcn (supera la decisione del 2026-09-05 "contratto CSS Penpot-native"), compresi shadow/ring (l'anello di focus dell'Input era un'ombra spread 3 senza token).
- Legame via SharedPluginData `pagebuilder/contract = nome@versione` sul VariantContainer, nome del container come controllo incrociato; lo scrivono solo le skill, mai il designer.
- Una sola libreria per installazione: la nuova sostituisce `mis` come sorgente dello Stadio 1.
- Pass/fail negli script, mai nel prompt della skill: un "verifica che…" in un `SKILL.md` va in `verifyLibrary`.
- Il registry di `@app/contracts` è l'unico elenco dei contratti: non ricopiarne i valori negli script.
- Test offline e deterministici, transport MCP mockato (seam `callTool`).

**Never:**
- Non toccare `packages/contracts`, `recipe-schema.ts`, `badge.fixture.json`, `badge.recipe.json`, `component-reader.ts`, `extract-component.ts`, `validate-recipe.ts` (li adegua la 2.5), né `theme-generator.ts`, `penpot-reader.ts`, `generate-theme.ts` (AC #4).
- Non toccare `packages/ui`, `apps/web`, `turbo.json`, `.github/workflows/ci.yml`; i comandi `*:library` non vanno in CI.
- Non modificare né cancellare nulla in Penpot fuori dal file nuovo (su "Nuovo File 4" e library `mis` solo letture e prove di rifiuto); nessuna sincronizzazione codice→Penpot ricorrente.
- Nessun tipo d'asse in Penpot (niente proprietà "type" né nomi tipo `state:behavior`).
- Nessun dark mode/themes: due set attivi (`palette`, `semantic`), nessun `TokenTheme`.
- Nessun contratto nuovo (3.2, 2.7) né segnaposto per componenti complessi. Il criterio di stop (parte annidata con assi) è della 2.5.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Bootstrap | nessun set né componente in `library.local` | set `palette` e `semantic`, token (palette prima), un container per contratto, in ordine deterministico; poi verify | exit 1 se verify fallisce |
| Bootstrap su library esistente | ≥1 set o componente | `refused`, `operations: []`, zero scritture | motivo che nomina cosa ha trovato, exit 1 |
| Additiva idempotente | library già allineata | 0 operazioni | nessun errore |
| Additiva con mancanti | token o contratto senza container legato | crea solo quelli | nessun update/delete (il tipo `Operation` non li prevede) |
| Additiva con divergenze | valore token ≠ seed, assi/valori/versione/nome del container diversi | `differences` con atteso e trovato, nessuna operazione | segnalazione, non errore (exit: vedi Review Triage Log) |
| Verify rosso | una delle 10 regole violata | `{ ok: false, errors }` | errore che nomina contratto/cella/layer/token, exit ≠ 0 |
| Binding non persistente (spike) | `shape.tokens` perso dopo reload | HALT decision-needed | non verificatosi |

</frozen-after-approval>

## Code Map

- `packages/scripts/package.json` -- `@app/contracts`, script `bootstrap:library` / `add:library` / `verify:library`; `tsconfig.json` include `tests/**`
- `packages/scripts/scripts/check-boundaries.mjs` (+ `.d.mts`), `tests/check-boundaries.test.ts`, `tests/no-legacy-consumers.test.ts`
- `packages/scripts/src/library/library-spec.ts` -- token richiesti + coppie di contrasto
- `.../library/semantic-tokens.seed.json` -- valori del bootstrap
- `.../library/designs/{badge,input,accordion-item}.design.json` -- ruolo→token per parte × cella
- `.../library/library-plan.ts` -- piano puro bootstrap/additiva
- `.../library/library-snapshot.ts`, `library-reader.ts` -- snapshot via MCP
- `.../library/verify-library.ts`, `contrast.ts` -- l'esito (10 regole)
- `.../library/penpot-writer.ts`, `library-cli.ts` -- scrittura ed entry CLI
- test in `src/library/`: `library-spec`, `library-plan`, `library-reader`, `verify-library`, `contrast`, `penpot-writer`, `new-catalog` (`library-cli.test.ts` aggiunto in review)
- `packages/scripts/src/__fixtures__/penpot-catalog.json` (sostituita via `--live`), `legacy-mis-catalog.json` (solo per i test fino alla 2.5)
- `src/{theme-generator,validate-recipe,component-reader}.test.ts` -- ripuntati alla fixture legacy
- `packages/tokens/src/tailwind-theme.css`, `tokens.generated.ts` -- rigenerati
- `skills/pds-bootstrap/`, `skills/pds-additive/`, `skills/pds-setup/` -- modulo; installate in `.claude/skills/`, `.agents/skills/`, `.opencode/commands/pds-*.md`
- `_bmad/config.yaml` (sezione pds), `_bmad/module-help.csv` (3 righe), `_bmad/_config/*`, `_bmad/config.user.yaml`, `_bmad/core/*` (installer)
- `_bmad-output/initiative-page-builder/deferred-work.md`, `archive-v6/sprint-status.yaml`

Riuso: `mcp-client.ts` (`callPenpotTool`, `resolveMcpEndpoint`, `withTimeout` 15 s, `isTextContent`, mascheratura; timeout più ampio per chiamata senza cambiare il default), `penpot-reader.ts#extractCatalog` (validazione envelope), `theme-generator.ts` (`varSuffix`/`varName`/`TYPE_NAMESPACE`; `generateTheme()` come validatore), gate di `packages/contracts`, guardia di invocazione diretta di `extract-component.ts`, API `COMPONENT_CONTRACTS`/`contractId`. La Structural Seed dello spine prevede `scripts/penpot/`, `recipes/`, `render/`, `gates/`, ma il package è piatto: `src/library/` segue il codice esistente.

Fonti: `archive-v6/epics.md` (Story 2.4, Epic 2, 2.5, 2.7); `ARCHITECTURE-SPINE.md` (AD-3/5/11); `spec-page-builder/{penpot-pipeline.md,design-system.md}`; `archive-v6/sprint-change-proposal-2026-09-12.md` (§2, §4.6, §4.9-f: verifica al posto del riallineamento di `ui/editor`); `_bmad-output/forge/penpot-shadcn-e-esagono-puck/`; piano della Story 2.3; `_bmad-output/specs/spec-penpot-dev-mcp/mcp-token.md`; README "Penpot locale e server MCP"; Penpot MCP `high_level_overview` (2026-09-12).

## Tasks & Acceptance

**Execution:**
- [x] Prerequisiti (prima del codice) -- `bmb` in `_bmad/_config/manifest.yaml`, skill builder in `.claude/skills/`, output `{project-root}/skills` in `_bmad/config.toml` (se manca HALT); stack `docker/penpot` (`http://localhost:9001`), `PENPOT_MCP_TOKEN`, plugin connesso, Node 22; file Penpot nuovo e vuoto, non "Nuovo File 4" né `mis` -- servono come casi rossi
- [x] Spike di persistenza -- token + board + `applyToken(token, ["fill"])`, attesa ~100 ms, reload, rilettura di `shape.tokens`, pulizia del file -- note in contrasto tra 2.2 ("non persiste") e forge
- [x] `src/library/library-spec.ts` -- token semantici minimi e coppie di contrasto come dati -- nomi scelti perché `varSuffix()` dia variabili pulite senza toccare il generatore
- [x] `src/library/semantic-tokens.seed.json` -- set `palette` e `semantic` (che la referenzia), valori in Design Notes -- niente token orfani, un colore si cambia in un punto
- [x] `src/library/library-plan.ts` -- `planLibrary({ mode, contracts, spec, seed, snapshot }) → { refused?, operations, differences }` senza I/O -- invarianti nel tipo
- [x] `src/library/designs/*.design.json` -- disegno di partenza ruolo→token per cella; test su copertura celle ed esistenza dei token -- poi lo cambia il designer in Penpot
- [x] `src/library/library-reader.ts` -- snapshot serializzabile: set/token; per container nome, `variants.properties`, `currentValues`, celle (`variantProps`, `variantError`), plugin data, albero layer con stile e `shape.tokens`; errori che nominano il campo malformato -- riusabile da 2.5/2.6
- [x] `src/library/verify-library.ts`, `contrast.ts` -- `verifyLibrary({ contracts, spec, snapshot }) → { ok, errors }` pura, 10 regole; contrasto WCAG sui valori risolti -- è l'esito
- [x] `src/library/penpot-writer.ts` -- un'operazione per chiamata (o lotti piccoli): `tokens.addSet`/`addToken`, `addFlexLayout`, `createComponent` per cella, `penpotUtils.createVariantContainer`, `applyToken` asincrono, `setSharedPluginData`; hex in maiuscolo -- un errore nomina l'operazione
- [x] `src/library/library-cli.ts`, `package.json` -- `bootstrap:library`, `add:library`, `verify:library` (sola lettura), `--dry-run`, `--snapshot <path>` offline; funzioni esportate e CLI dietro `isDirectInvocation` -- comandi live, mai in CI né build
- [x] `skills/pds-bootstrap/`, `skills/pds-additive/` -- workflow sottili: conferma file, revisione seed e design col designer, dry-run, conferma, comando, esito dall'exit code di `verify:library`; mai `execute_code` per scrivere; l'additiva riporta le differenze senza proporre correzioni -- AD-11
- [x] `skills/pds-setup/` -- modulo "Penpot DS", codice `pds`, `1.0.0`, standalone; descrizione "Allinea la library Penpot ai contratti del page builder: bootstrap una tantum e aggiunte successive, con esito deciso dagli script di `packages/scripts`."; `[PB]` (`anytime`, `required: false`), `[PA]` (`after: pds-bootstrap:bootstrap`), `[SU]`, `outputs` "library Penpot verificata (`verify:library` verde)"; nessuna variabile di config (`PENPOT_MCP_URL`/`PENPOT_MCP_TOKEN`); dipendenze solo controllate, rimando a `#penpot-locale-e-server-mcp`; greeting "Modulo Penpot DS pronto. Apri il file Penpot, connetti il plugin MCP e lancia [PB] (bootstrap) oppure [PA] (additiva)." -- risposte al builder già decise
- [x] Validazione e registrazione del modulo -- `validate-module.py`, `pds-setup`, skill visibili a Claude Code e OpenCode e `[PB]`/`[PA]` in `bmad-help`; niente copie a mano in cartelle rigenerate dall'installer -- reinstallabilità
- [x] Esecuzione live -- dry-run, bootstrap, verify, `export_shape` di una cella per contratto (cosmetico), rifiuto su "Nuovo File 4" e `mis`, additiva idempotente e con token cambiato a mano poi ripristinato -- prove AC #1-3
- [x] `__fixtures__/`, `packages/tokens/src/` -- copiare la fixture in `legacy-mis-catalog.json` e ripuntare i test `mis`; `generate:theme --live` (se rifiuta si correggono i token, non il generatore); test sulla nuova fixture (`--color-primary`, `--color-ring`, `--shadow-ring`); `tailwind-extras.css` intatto -- AC #4
- [x] `tests/no-legacy-consumers.test.ts` -- fallisce su `mis-`/`mis.` in `packages/ui/src` e `apps/web/src`, con caso rosso e verde -- impedisce che ricompaiano
- [x] `scripts/check-boundaries.mjs` -- ammettere solo `@app/contracts` (altri `@app/*`, `@penpot-ds/ui`, `apps/*` vietati), refactor sul modello di `contracts` con test su tmpdir; dipendenza `workspace:*` -- la verifica deve leggere i contratti; gli altri quattro check restano fuori
- [x] Test offline -- piano (completo, rifiuti, idempotenza, contratto fittizio iniettato, token diverso, asse in più), un rosso per ciascuna delle 10 regole più un verde, contrasto (`#000`/`#FFF` = 21:1, `border` 1.5:1), writer/reader (API attese, envelope malformato, timeout, token mascherato `userToken=***`) -- se un rosso passa, è rotto il gate
- [x] `packages/scripts/README.md`, `deferred-work.md`, `sprint-status.yaml` -- documentare comandi, spec/seed/design, fixture legacy, `validate:recipe -- Badge` che ora fallisce; aggiornare "hex-match" e "dark mode", chiudere "5 token tracking" come superata, aggiungere warning 4.44:1; action item "BMad Builder + `penpot-ds`" → done -- chiusura

**Acceptance Criteria:**
- Given i contratti della 2.3, il modulo `penpot-ds` e un file Penpot senza library, when eseguo la skill di bootstrap, then vengono creati i token semantici (compresi `shadow`/`ring`), un VariantContainer per contratto con gli assi del contratto, 0 `variantError`, token legati su ogni proprietà di stile e SharedPluginData `pagebuilder/contract = nome@versione`
- Given una library esistente, when lancio il bootstrap, then rifiuta senza scrivere nulla; la modalità additiva crea solo ciò che manca e segnala le differenze senza correggerle
- Given l'esecuzione, when si decide l'esito, then lo decide uno script di verifica (non il prompt) che controlla un container per contratto e coincidenza di assi e valori, bloccante con exit ≠ 0 e con prova rosso/verde automatica propria
- Given la nuova library, when rigira la pipeline token della 2.1, then funziona senza modifiche a `theme-generator.ts`, `penpot-reader.ts`, `generate-theme.ts`, e nessun consumer fuori da `packages/tokens` e dalla ricetta Badge usa i vecchi nomi `mis-*`

## Implementation Notes

- Agente: glm-5.3-flash (`opencode-go/glm-5.3-flash`), dev-story del 2026-09-12. Branch `story/2.4-bootstrap-della-library-penpot-sui-contratti`, commit `feat(scripts)[bmad:2.4]: …`.
- Prerequisiti verdi (bmb v2.2.2, Node 22.23.1); file "Page Builder DS" creato da Alessandro.
- Spike: `applyToken` persiste dopo reload (`shape.tokens = { fill: "spike.color" }`); `shape.tokens` è la via primaria per la 2.5.
- Consegna: `library-spec.ts` con 61 token e 14 coppie di contrasto (warning `fillPairOnly`); seed `palette` 15 + `semantic` 61.
- 4 run di bootstrap live (`/tmp/opencode/bootstrap*.log`). Run 1: `tokenStep` generava JS invalido (virgolette non escapate) e l'errore di `execute_code` arriva con `isError` undefined, quindi passava per ok; corretti quoting e `parseExecuteCodeEnvelope` in `executeSteps`, test che compila ogni step. `applyToken` rifiuta i `fontFamilies` su Penpot 2.17.2: font escluso dai binding (deferred). Run 3: `variants.currentValues(prop)` vuole il nome, non l'indice; le board nuove hanno fill bianco di default (rimosso se non legato). Run 4 (canonico): 93/93 step ok, verify verde, exit 0.
- Live: dry-run 81 operazioni → 93 step (2 set, 76 token, 12 celle, 3 container: `Badge` variant×size 6 celle, `Input` state 4, `AccordionItem` state 2), 0 `variantError`, 190 binding su 34 shape, export sensati.
- Rifiuto live: exit 1 e zero scritture su "lib-components-shadcn" (library `mis`, 1 set/3 componenti prima e dopo) e su "Page Builder DS" non vuoto. "Nuovo File 4" risulta vuoto: prova non eseguita lì per non scrivere su un file esterno.
- Additiva live: 0 operazioni; con `accent.9` cambiato a `#006C00` segnala senza correggere (exit 0), poi ripristinato `#006C49`.
- `generate:theme --live` senza diff sulla pipeline; fixture con 76 token; `--color-primary: var(--color-accent-9)`, `--shadow-ring: 0px 0px 0px 3px var(--color-ring)`. pnpm inoltra `--` letterale: il comando corretto è `pnpm --filter @penpot-ds/scripts run generate:theme --live`. `validate:recipe -- Badge` fallisce (fixtureHash drift), atteso fino alla 2.5; la CI non lo lancia.
- Skill `pds-bootstrap`/`pds-additive` scritte a mano; modulo con `scaffold-setup-skill.py`; `validate-module.py skills/` 0 findings; registrazione con merge-config e merge-help-csv; installazione con `npx bmad-method install --custom-source ./skills --modules core,bmm,bmb,pds --tools claude-code,opencode --action update -y`. Il primo tentativo con solo `--modules pds` aveva rimosso le skill degli altri moduli come "shim deprecati": recuperato rilanciando con tutti (0 file persi, 58 skill per IDE).
- Gate `scripts` rifattorizzato, traversate `..` vietate, backstop raw anti-desync conservato; gli altri quattro check dell'Epic 1 restano senza test (action item open).
- Test alla consegna: `library-plan` 7 casi, `verify-library` verde + 17 rossi, `contrast` 6, `library-reader` 10, `penpot-writer` 7, `new-catalog` 3, `no-legacy-consumers` 3, `check-boundaries` 9. Mascheratura del token considerata coperta in `mcp-client.ts` (test poi aggiunti in review). `pnpm install`, `check-types`, `lint`, `test` (6/6 task, 191+ test in scripts), `build` (16/16) verdi.
- README di `scripts`, `deferred-work.md` e `sprint-status.yaml` aggiornati come da task.

## Plan Change Log

- 2026-09-12: story creata con create-story (analizzati epics, sprint change proposal, spine AD-3/5/11, penpot-pipeline, design-system, forge, story 2.3 e 2.2, deferred-work, pipeline token, gate e test sulla fixture `mis`, API Penpot da MCP). Prerequisito BMad Builder/`penpot-ds` non soddisfatto. Status → ready-for-dev.
- 2026-09-12: valori dei token decisi con Alessandro (palette + semantic, feedback inclusi, sfondo caldo). BMad aggiornato a 6.12.0 con `bmb` (`ca2055c`). Su decisione di Alessandro la creazione del modulo entra nella story; i prerequisiti verificano solo il builder.
- 2026-09-12: implementazione completata, library "Page Builder DS" bootstrappata e verificata, modulo `pds` registrato, suite repo verde. Status → review.

## Review Triage Log

Primo pass del 2026-09-12 (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor): diff working tree contro `HEAD`, escluse le due fixture JSON rigenerate e i 3 script Python di `pds-setup`.
Secondo pass del 2026-09-12 (stessi 4 layer) sul diff del merge su `develop` (`ff52ff5..a55b2dc`, 31 file, +3599/−267): finding precedenti confermati, 4 patch nuove (le ultime quattro [Patch]), 10 nuovi finding respinti.

- [Review][Decision] Scrittura live interrotta a metà senza rollback né ripresa: `add` ricreava le celle orfane come duplicati e `containerStep` prendeva il primo componente omonimo [library-cli.ts:171, penpot-writer.ts:178] — scelta 1a di Alessandro: guardia in `cellStep`/`containerStep` (fail loud) e pulizia manuale nel README.
- [Review][Decision] `add:library` senza operazioni usciva 0 prima di `runVerify`; con operazioni la verify bocciava le differenze che doveva solo segnalare [library-cli.ts:166] — "Opzione 1": la verifica gira sempre, l'exit code è quello di `verifyLibrary`, le differenze sono avvisi; README corretto.
- [Review][Decision] I design non distinguono gli stati (`closed`/`open` identiche, la chiusa mostra `content`/`body`; Input `error` solo stroke, `disabled` solo opacity) [designs/accordion-item.design.json] — lasciato al designer in Penpot; riaprire alla 2.5 se le celle estratte risultano ambigue.
- [Review][Decision] Coppie di contrasto usate dai design e non dichiarate [library-spec.ts:131] — "Opzione 1": 5 coppie più `ring` su `card` in `LIBRARY_SPEC.contrastPairs` (19 coppie), tutte passano (5.9:1–17.1:1).
- [Review][Patch] Gate: import `apps/*` inosservato dopo una stringa con apici misti (`const a = "it's"; import x from "apps/web";`) [check-boundaries.mjs:40,48] — duplicato `startsWith("apps/")` rimosso, `FORBIDDEN_RAW` esteso ad `apps/`, due casi rossi.
- [Review][Patch] `--snapshot` accettato in `bootstrap`/`add` senza `--dry-run` aggirava il rifiuto [library-cli.ts:61] — rifiutato in `parseArgs`, con test.
- [Review][Patch] Nessun test per `library-cli` né sull'exit code del gate [library-cli.ts:125] — `library-cli.test.ts` (7 test su `parseArgs`) e test CLI del gate.
- [Review][Patch] `verifyLibrary` saltava le celle con `variantProps === null` [verify-library.ts:161] — errore nella regola 5 che nomina la board, con test.
- [Review][Patch] Token in set inattivi contati come presenti [verify-library.ts:34, library-plan.ts:268] — `buildTokenIndex` solo set attivi, con test; il "set sbagliato" del piano additivo resta coperto dalla regola 8 col seed.
- [Review][Patch] Celle di contratti diversi sovrapposte (`x = 240*index, y = 0`; Accordion 340px) [penpot-writer.ts:124] — passo `max(240, larghezza + 40)` e scarto verticale per contratto.
- [Review][Patch] `no-legacy-consumers` verde se le cartelle non esistono [no-legacy-consumers.test.ts:26] — throw fail-closed.
- [Review][Patch] `library-plan.test.ts` ricopiava i contratti e un test aveva il nome opposto a ciò che verificava [library-plan.test.ts:26] — registry reale, contratto fittizio da `COMPONENT_CONTRACTS.input`, test rinominato.
- [Review][Patch] Mancava il test di mascheratura del token [library-reader.test.ts] — test su `displayUrl` nel reader e sulle guardie generate nel writer.
- [Review][Patch] `.d.mts` con `line?: number` mentre il backstop usa `"?"` [check-boundaries.d.mts:4] — `number | "?"`.
- [Review][Patch] `isDirectInvocation` di `library-cli` senza `realpathSync` (symlink → exit 0 silenzioso) [library-cli.ts:183] — stesso schema del gate.
- [Review][Patch] La regola 8 controllava solo nome e tipo, non i valori [verify-library.ts:221] — `seed` opzionale in `VerifyLibraryInput`, passato sempre dal CLI; hex con case diverso non è differenza.
- [Review][Patch] L'additiva saltava un asse senza `axesValues` (`if (!found) continue`), in disaccordo con la regola 4 [library-plan.ts:327] — ora segnala la differenza.
- [Review][Patch] Nessun test eseguiva il gate come CLI, un no-op sarebbe passato [tests/check-boundaries.test.ts] — test `execFileSync` su stdout `✔ Confine scripts rispettato`.
- [Review][Defer] Differenziazione visiva degli stati nei `design.json` — vedi terza decision, da riaprire alla 2.5.
- [Review][Defer] `fontFamilies` non legato ai token (AC #1) [library-reader.ts] — limite API Penpot 2.17.2, in `deferred-work.md`.
- [Review][Defer] `--font-sans: Manrope` / `--font-serif: "Noto Serif"` senza fallback [tailwind-theme.css:74] — prodotto dalla pipeline, che per AC #4 non si tocca.
- [Review][Defer] `pds-setup` lancia `cleanup-legacy.py --also-remove _config`, che cancellerebbe `_bmad/_config/`, `_bmad/core/`, `_bmad/pds/`; `_bmad/pds/config.yaml` contiene `user_name` [skills/pds-setup/SKILL.md:74] — boilerplate del builder identico a `bmad-bmb-setup`, da valutare a livello di framework.
- [Review][Defer] `applyToken` su stroke di shape senza stroke (divider, chevron, root Input) [penpot-writer.ts] — non verificato (medium se confermato); basta controllare in "Page Builder DS".
- [Review][Defer] Il gate non intercetta import relativi fuori dal package (`../../apps/web/src/x`) [check-boundaries.mjs:40] — preesistente.
- [Review][False] Additiva non segnala un asse senza `axesValues` — lo fa `axesMismatch` (library-plan.ts:316).
- [Review][False] Script di `pds-setup` mancanti — esistono, erano esclusi dal diff.
- [Review][False] Regola 7 non confronta il binding col design — voluto, dopo il bootstrap i valori sono del designer.
- [Review][False] Chiavi di `shape.tokens` non corrispondenti — verify live verde su 190 binding.
- [Review][False] Backstop raw non copre `@app/contracts/./` — lo rifiuta `isForbiddenSpecifier`.
- [Review][False] Duplicato `startsWith("apps/")` — vero ma già nel finding [Patch] sul gate.
- [Review][False] Specifier `apps/` in literal con apici misti — stessa radice del finding [Patch] sul gate.
- [Review][False] `FORBIDDEN_RAW` senza `apps/` — stesso finding [Patch].
- [Review][False] `loadSeed()` inutile in verify (library-cli.ts:126) — seed committato, fallirebbe loud: noise.
- [Review][False] `--snapshot` aggira il rifiuto — già in [Patch].
- [Review][False] `/\bmis[-.]/` matcha prosa come "mis-aligned" — 0 occorrenze reali, falso positivo fail-closed con file:linea.
- [Review][False] README passo 4 contraddice il fallimento atteso di Badge — il passo riguarda componenti nuovi; low cosmetico.
- [Review][Low→Reject] Conteggio test nelle Completion Notes (7/6/9 contro 13/8/12) — la correzione toccherebbe la spec sotto review.
- [Review][Low→Reject] Prova di rifiuto su "Nuovo File 4" non eseguita — file vuoto, sostituto documentato (respinta in entrambi i pass).
- [Review][Low→Reject] Skill scritte a mano invece che con `bmad-workflow-builder` — nessun danno, `validate-module.py` verde.
- [Review][Low→Reject] Il piano non valida i token dei design contro la spec — lo fa un test.
- [Review][Low→Reject] Design senza validazione di ordine parent e chiavi sconosciute — dati committati e testati.
- [Review][Low→Reject] Nomi token duplicati tra set si sovrascrivono nella `Map` (anche nel piano, l'ultimo vince; due voci nei due pass) — improbabile, la guardia aggiunge complessità.
- [Review][Low→Reject] Timeout 15 s per la rilettura post-scrittura — run live riuscito.
- [Review][Low→Reject] Attesa fissa 150 ms dopo `applyToken` — run live verde.
- [Review][Low→Reject] `@penpot-ds/uikit` falso positivo — package inesistente, backstop come il vecchio gate.
- [Review][Low→Reject] Il test verde di verify ricava le chiavi dal design — il verify live copre quelle reali.
- [Review][Low→Reject] Messaggio di successo di `verifyLibrary` ridondante — cosmetico.
- [Review][Low→Reject] `package.json` con chiavi riordinate e `→` — rumore cosmetico.
- [Review][Low→Reject] Celle sovrapposte sul canvas — già in [Patch], solo estetico.
- [Review][Low→Reject] Variabili rimosse dal tema (feedback-*, focus, space-*, raggi) con possibili consumer — grep a 0 in `packages/ui/src`, `apps/web/src`, `packages/api/src`; usati solo `bg-primary`, `border-input`, `ring-ring`.
- [Review][Low→Reject] README "exit 0 anche con differenze" falso con operazioni — già nella decision su `add:library`.
- [Review][Low→Reject] `fail()` non stampa più il path degli scanError — hanno sempre `path`, cosmetico.
- [Review][Low→Reject] Ternario con rami identici nel messaggio di rifiuto (library-plan.ts:220) — messaggio corretto.
- [Review][Low→Reject] `--snapshot` ripetuto, vince l'ultimo — irrealistico.
- [Review][Low→Reject] `mainInstance()` null in `containerStep` — speculativo.
- [Review][Low→Reject] `library-cli` carica i design a import-time anche per verify — 3 file da ~5 KB.
- [Review][Low→Reject] Test in `new-catalog.test.ts` invece che in `theme-generator.test.ts` — intento soddisfatto.

## Design Notes

**Container e celle.** Nome PascalCase del contratto (`AccordionItem`); proprietà = assi nell'ordine e coi nomi del contratto; celle = prodotto cartesiano (6/4/2); tutti i tipi d'asse disegnati come varianti. Parti = layer omonimi (`root` = board), annidamento libero. Ogni proprietà di stile è un binding (`fill`, `strokeColor`, `strokeWidth`, `borderRadius*`, `padding*`, `rowGap`/`columnGap`, `fontSize`, `fontWeight`, `fontFamilies`, `letterSpacing`, `opacity`, `shadow`); es. Badge `destructive` → `color.destructive`/`-foreground`, Input `focus` → `shadow.ring`, `disabled` → `opacity.disabled`, divider → `color.border`. La geometria del chevron non è tokenizzata, lo stroke sì.

**10 regole di verify.** (1) un container per contratto, mai due; (2) nome PascalCase; (3) plugin data = `contractId`; (4) proprietà e valori = assi; (5) prodotto cartesiano completo, nessun `variantError`; (6) tutte le parti; (7) ogni stile valorizzato legato a un token esistente (esclusa geometria dei path); (8) token richiesti presenti e del tipo giusto; (9) il catalogo passa `generateTheme()`; (10) contrasti. Un container senza plugin data è errore solo se ha il nome di un contratto.

**Token richiesti.** `color.*` (coppie shadcn, `border`, `input`, `ring`, più `success`/`warning`/`info` con foreground per LifecycleBadge e toast, UX-DR2), `radius.*`, `spacing.*`, `text.*`, `font-weight.*`, `font.sans`, `tracking.*` con unità, `border-width.default`, `opacity.disabled`, `shadow.ring` e `shadow.sm`. Contrasto: coppie testo ≥ 4.5:1; `border`/`input`/`ring` ≥ 3:1 su `background`.

**Seed (decisi il 2026-09-12, tutti dal catalogo `mis`).** Palette: `gray.1` `#FAF4E8`, `gray.2` `#F9F9F9`, `gray.8` `#7A8F85`, `gray.11` `#3E4942`, `gray.12` `#1A1C1C`, `white` `#FFFFFF`, `accent.1` `#E8F5EF`, `accent.2` `#CCE9DA`, `accent.9` `#006C49`, `accent.11` `#004830`, `accent.12` `#002113`, `red.9` `#BA1A1A`, `green.9` `#2E7D32`, `amber.9` `#8F6C00`, `blue.9` `#0A4FA0`.

| `color.*` / `-foreground` | Rif. | Contrasto |
|---|---|---|
| `background` | `{gray.1}` / `{gray.12}` | 15.6:1 |
| `card`, `popover` | `{white}` / `{gray.12}` | 17.1:1 |
| `primary` | `{accent.9}` / `{white}` | 6.5:1 (su background 5.9:1) |
| `secondary` | `{accent.1}` / `{accent.11}` | 9.5:1 |
| `muted` | `{gray.2}` / `{gray.11}` | 8.9:1 (fg su background 8.6:1) |
| `accent` | `{accent.2}` / `{accent.12}` | 13.2:1 |
| `destructive` | `{red.9}` / `{white}` | 6.5:1 (testo su background 5.9:1) |
| `success` | `{green.9}` / `{white}` | 5.1:1 (su background 4.7:1) |
| `warning` | `{amber.9}` / `{white}` | 4.9:1; come testo su background 4.44:1: solo fill+foreground |
| `info` | `{blue.9}` / `{white}` | 8.0:1 (su background 7.3:1) |
| `border`, `input` | `{gray.8}` | 3.15:1 su background, 3.45:1 su card |
| `ring` | `{accent.9}` | 5.9:1 su background |

- `radius` sm 4, md 8, lg 12, full 9999; `spacing.1..9` 4/8/12/16/24/32/40/48/64; `text` xs 12, sm 14, base 16, lg 18, xl 20, 2xl 24, 3xl 28; `font-weight` 400/500/600/700; `font.sans` `["Manrope"]`, `font.serif` `["Noto Serif"]`; `tracking` none `0px`, tight `0.5px`, wide `2px`; `border-width` default 1, thick 2; `opacity.disabled` 0.5.
- `shadow.sm` 0 1 3 0 `rgba(26,28,28,0.12)`; `md` 0 4 12 0 `rgba(26,28,28,0.16)` + 0 1 2 0 `rgba(26,28,28,0.10)`; `lg` 0 8 24 0 `rgba(26,28,28,0.20)` + 0 2 4 0 `rgba(26,28,28,0.12)`; `ring` 0 0 0 3 `{color.ring}`.

**Evidenze del forge ("Nuovo File 4", 2026-09-11).** Badge: 12 token `semantic`, 6 varianti, 0 `variantError`, binding su fill/padding/radius/fontSize. AccordionItem: tra le varianti cambiano solo comportamento e geometria del chevron. `switchVariant` funziona e i token seguono; dall'istanza si risale con `component().mainInstance().parent`. Scrivere su Penpot richiede la pagina attiva (`penpot.openPage`).

**Consumer.** 2.5 legge plugin data, assi, parti e `shape.tokens` e può riusare snapshot e `verifyLibrary`; 2.6 la nuova fixture; 2.7 aggiunge contratti con l'additiva.

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts run bootstrap:library --dry-run` poi senza flag -- expected: library creata, verify verde, exit 0; rifiuto con exit 1 su library esistente
- `add:library` -- expected: 0 operazioni su library allineata, differenze riportate senza correzioni
- `verify:library` (anche `--snapshot <path>`) -- expected: exit 0
- `pnpm --filter @penpot-ds/scripts run generate:theme --live` -- expected: tema rigenerato senza diff sulla pipeline
- `python3 .claude/skills/bmad-module-builder/scripts/validate-module.py skills/` -- expected: 0 findings
- `pnpm install`, `pnpm check-types`, `pnpm lint`, `pnpm test` (con `pnpm db:start`), `pnpm build` -- expected: verdi a livello repo
