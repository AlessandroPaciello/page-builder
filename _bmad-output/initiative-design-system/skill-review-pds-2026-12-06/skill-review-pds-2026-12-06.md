# Review e validate — pds-design, pds-code, pds-setup, bmad-git-flow

- Data: 2026-12-06 · branch `chore/toolsmith` @ `f80fea3`
- Fonte analizzata: `skills/pds/pds-design`, `skills/pds/pds-code`, `skills/pds/pds-setup`, `skills/git-flow/bmad-git-flow`
- Modalità: sola lettura. Nessuna skill modificata, nessun commit.
- Metodo: pre-pass deterministici di `bmad-workflow-builder` (`prepass-prompt-metrics`, `prepass-workflow-integrity`, `scan-path-standards`, `scan-scripts`), poi le cinque lenti (leanness, architecture, determinism, customization, enhancement) applicate in contesto, più il confronto di ogni percorso e fatto citato con lo stato reale del repo. Validazione del modulo con i criteri di `bmad-module-builder` (VM) e del runtime v7 (`bmad` → `setup.py`, `bmod.toml`).
- Gravità: **alta** = istruzione sbagliata o che si rompe fuori da questo repo · **media** = deriva, duplicazione o accoppiamento che costerà alla migrazione · **bassa** = pulizia.

## Copie installate

`.agents/skills/` coincide con la fonte per pds-design, pds-code e bmad-git-flow, ma **pds-setup è indietro anche lì** (`assets/module.yaml` col greeting «pds-code arriva con la Story 2.29», `module-help.csv` senza le 5 righe di pds-code); `.claude/skills/` ha lo stesso pds-setup vecchio e in più un pds-design vecchio (`references/kit-wrappers.md` righe 27–29, `references/draw-component.md` righe 22–27).

## Sintesi

| Skill | Voto | Alta | Media | Bassa |
|---|---|---|---|---|
| pds-design | discreto | 4 | 10 | 4 |
| pds-code | discreto | 3 | 6 | 3 |
| pds-setup | scarso come forma, ok come codice | 3 | 3 | 3 |
| bmad-git-flow | discreto | 3 | 5 | 5 |

**Punti di forza da preservare.** Le skill pds mettono il determinismo dove deve stare: ogni lettura, verifica e scrittura di file `@generated` passa da uno strumento MCP (`describe_component`, `verify_component`, `generate_component`, `extract_theme`, `group_variants`), e la skill si occupa di giudizio e conferme. La regola «un sì vale per ciò che hai mostrato» è coerente in tutti i file. Le sezioni «Non fai» sono precise e verificabili. I 24 test di `merge-config.py` passano. Tutti i 22 percorsi di `packages/` citati esistono.

**Temi (radici comuni).**
1. **Cronologia nel testo**: story, osservazioni (P2–P4), date, spike e «questo branch» invecchiano male e in due casi sono già falsi (`SCHEMA_VERSION` 6, «Badge/ShopCard della 2.31»). → Domanda 1.
2. **Valori di page-builder scritti come regola**: ~70 occorrenze di percorsi `packages/...`, filtri pnpm e nomi di componente. Bloccano la migrazione in un repo DS usato da più progetti. → Domanda 2.
3. **Formato v6 del modulo**: `pds-setup` + `module.yaml` + `_bmad/config.yaml`, mentre il runtime v7 legge `bmod.toml` e `_bmad/config.toml`. → Domanda 3.
4. **Regole duplicate in più file** (assi di rendering in 5 posti, nomi riservati in 4, `finish` di git-flow in 2) → deriva già visibile.

---

## pds-design

| ID | File:riga | Gravità | Finding | Correzione proposta |
|---|---|---|---|---|
| D1 | `references/contract-rules.md:51` | **alta** | «una voce di una `SCHEMA_VERSION` mai rilasciata (è il caso della 6 in questo branch) si riscrive». Oggi `SCHEMA_VERSION = 10`: il fatto è falso e spinge a riscrivere una voce del fingerprint che potrebbe essere rilasciata. | Togli la parentesi. Rendi verificabile «mai rilasciata» (es. «la versione non compare in nessun tag/merge su `main`: controlla con `git tag --contains` o chiedi»), mai un numero scritto nel testo. |
| D2 | `SKILL.md:27` | **alta** | L'attivazione legge `{project-root}/_bmad/config.yaml`, sezione `pds`: formato v6. In un progetto v7 la configurazione sta in `_bmad/config.toml` `[modules.pds]`; fuori da questo repo il controllo fallisce o legge un file che non esiste. | Leggi la config con `uv run {project-root}/_bmad/scripts/resolve_config.py` (chiave `modules.pds`) dopo la migrazione a `bmod.toml` (vedi Domanda 3). |
| D3 | `SKILL.md:27` (e `pds-code/SKILL.md:30`) | **alta** | Il cancello controlla quattro valori che hanno un solo valore possibile (`react`, `base-ui`, `tailwind-v4`, `fontsource`): non verifica il progetto, verifica che qualcuno abbia lanciato il setup. Leanness: test «difende dalla propria assenza». | Sostituisci con un controllo reale del progetto (dipendenze in `package.json` del pacchetto UI: `@base-ui-components/react`, `tailwindcss@^4`, `@fontsource/*`), oppure dichiara lo stack come presupposto del modulo e togli il controllo. |
| D4 | intera skill (vedi Domanda 2) | **alta** | Percorsi di page-builder usati come regola: `packages/contracts/**` (26 occorrenze), `packages/scripts/src/core/rendering.ts` (7), `packages/tokens/src` (5), `@app/contracts` (5). Nel repo DS il layout sarà diverso. | Domanda 2: chiavi di config del modulo per le radici; i file del nucleo esposti dagli strumenti MCP invece che per percorso. |
| D5 | `references/contract-from-design.md:48`, `references/draw-component.md:54-55` | media | «La ricerca della Multiselect è un asse dell'editor (Story 2.37)», «lo chiude 2.37 o MS». Instrada verso una story invece che verso una voce della skill; la regola sulla `search` è una decisione di progetto, non del modulo. | Togli i riferimenti alla story: «lo chiude MS». Sposta la regola specifica della Multiselect nella documentazione del progetto (o nel contratto stesso, come commento). |
| D6 | `references/contract-new.md:27` | media | Esempio «`SCHEMA_VERSION` 6 → 7»: oggi è 10. Un esempio datato sembra un'istruzione. | «`SCHEMA_VERSION` N → N+1». |
| D7 | `contract-from-design.md:15,41`, `contract-new.md:18,27`, `draw-component.md:10` | media | Etichette di osservazione «(P2)», «(P3)», «(P4)» senza definizione nella skill: chi legge non sa cosa siano. | Togli le etichette; la regola che segue è già autosufficiente. |
| D8 | `contract-rules.md:3`, `contract-from-design.md:46` | media | «AD-1, AD-11 v3», «AD-5»: decisioni dell'architettura di page-builder; nel repo DS non risolvono. | Togli gli ID, oppure, se servono come fonte, citali come documento del modulo che li contiene. |
| D9 | `references/contract-new.md:9` | media | Ricette lette da `_bmad-output/spikes/penpot-ai-kit-2026-10-10/recipes/`: percorso di uno spike datato di questo progetto. | Sposta `card.md` e `carousel.md` in `pds-design/assets/recipes/` (vanno col modulo) o usa una chiave `recipes_dir` con quel default. |
| D10 | `contract-from-design.md:21-23`, `contract-rules.md:38`, `structure-diff.md:15`, `draw-component.md:7`, `contract-new.md:18` | media | L'elenco degli assi di rendering (`open`, `display`, `removable`, `checked`, `content`) è ripetuto in 5 file, e diverge già: `contract-new.md:18` include `value`, che `rendering.ts` non dichiara. `draw-component.md:7` ricopia per contratto la tabella di `rendering.ts`. | Una sola fonte: chiedi gli assi al nucleo (uno strumento `rendering_axes { contract }`, o il campo nella risposta di `describe_component`) e nei file scrivi «gli assi di rendering dichiarati dal nucleo». |
| D11 | `contract-from-design.md:52`, `draw-component.md:10-13`, `contract-new.md:27`, `contract-rules.md:40` | media | La regola dei nomi riservati (parti kebab vs assi `IDENTIFIER`) è scritta per esteso quattro volte. | Tienila in `contract-rules.md`; negli altri file un rimando di una riga. |
| D12 | `SKILL.md:28` (anche `pds-code/SKILL.md:31`) | media | «`/mcp` → `pds` → reconnect» e «`opencode.json` ha solo `penpot`»: comando di Claude Code e fatto ormai falso (`opencode.json` registra anche `pds`). L'URL `http://localhost:9001/mcp/stream` è un dato di `.mcp.json`. | «Se `pds` non risponde, riavvia il server MCP dal tuo client e fermati». Togli l'URL: basta controllare che `.mcp.json` registri `penpot` e `pds`. |
| D13 | `references/kit-wrappers.md:27-29` | media | Limiti legati a versioni (kit 0.5.1/0.6.0, Penpot 2.18.3/2.20): utili, ma senza la versione verificata del progetto in un solo posto. | Una riga in cima alla tabella: «verificato con kit X e Penpot Y; leggi `penpot.version` all'attivazione» e lascia le condizioni per versione. |
| D14 | `contract-from-design.md:25,45`, `draw-component.md:21,27,44` | media | La procedura usa la Multiselect come caso guida: `Multiselect Panel` come eccezione (`draw-component.md:27`) e i 5 field ripetuti (`contract-from-design.md:45`) sono dati di progetto, non regole. | Riformula come regola generica («un componente annidato che è già un container di varianti non diventa una famiglia di celle del contratto») e tieni la Multiselect al massimo come esempio marcato «es.». |
| D15 | `references/draw-component.md:22` | bassa | «(prova del 2026-11-29 sul Badge)». | Togli la provenienza; resta la regola con la condizione «su Penpot 2.18». |
| D16 | `references/status-check.md:27` | bassa | «(lo scrive `pds-code`, Story 2.29)». | Togli «Story 2.29». |
| D17 | `SKILL.md:14` | bassa | `{skill-name}` è definito e mai usato. | Togli la riga. |
| D18 | `SKILL.md` (pre-pass) | bassa | Il pre-pass segnala «Missing ## Overview / ## On Activation» e «description senza Use when»: falsi positivi (titoli in italiano, «Use only when»). Nessuna azione, ma `## On activation` → `## On Activation` silenzia il lint. | Facoltativo. |

## pds-code

| ID | File:riga | Gravità | Finding | Correzione proposta |
|---|---|---|---|---|
| C1 | `SKILL.md:30` | **alta** | Come D2 e D3: legge `_bmad/config.yaml` e controlla quattro costanti. | Come D2/D3. |
| C2 | `SKILL.md:8`, `theme-extract.md:3,21-29,37`, `generate.md:3,24`, `align.md:18-19`, `gate.md:14-32` | **alta** | Radici e pacchetti di page-builder come regola: `packages/tokens/src`, `packages/ui/src/domains`, `@penpot-ds/tokens`, `@penpot-ds/ui`, filtro `storybook`. Notare: nella stessa skill convivono `@penpot-ds/*` e (in pds-design) `@app/contracts`, cioè due proprietari diversi. | Chiavi di config (Domanda 2): `tokens_dir`, `tokens_package`, `ui_dir`, `ui_package`, `storybook_filter`. |
| C3 | `references/behaviour.md:15` | **alta** | Un blocco dipende da `_bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md`: in un altro progetto il file non esiste, e la regola non dice cosa fare se manca. | Chiave facoltativa `a11y_baseline` (default vuoto); se vuota, la fonte è solo APG + Base UI. |
| C4 | `references/behaviour.md:35` | media | «(Badge, ShopCard e Carousel sono della 2.31)»: falso oggi (`badge.ts` e `shop-card.ts` esistono). | Togli la parentesi; la regola «solo il componente dato» basta. |
| C5 | `references/answers.md:73` | media | «oggi 2.18.3, misurata il 2026-11-02» e `packages/scripts/collaudo/README.md`: data e versione nel testo diventano false al primo aggiornamento di Penpot. | «La tabella del README del collaudo dev'essere misurata sulla versione restituita da `penpot.version`; se non lo è, …». Il percorso del README va col nucleo (Domanda 2). |
| C6 | `references/gate.md:16-23` | media | La tabella dei test è la mappa dei test di page-builder (6 file). Come regola del modulo è fragile; come documentazione è utile. | Tieni nel modulo solo «`pnpm check-types` + `pnpm test` dalla root, riporta comando-test-file» e sposta la tabella nella documentazione del pacchetto UI/DS. |
| C7 | `references/behaviour.md:22` | media | Modello di stile dei test: `packages/ui/src/editor/dropdown-menu.test.tsx`. | «come un test esistente del pacchetto UI (es. un `*.test.tsx` accanto a un componente)». |
| C8 | `SKILL.md:25` vs `references/behaviour.md` | media | Il comportamento è descritto per intero sia nel SKILL.md sia nella reference. | Nel SKILL.md una riga + rimando. |
| C9 | `verify.md:46` vs `answers.md:71` | media | La regola «stesso layer in più celle = una domanda» è scritta due volte. | Tienila in `answers.md`. |
| C10 | `references/generate.md:7` | bassa | Composizione Multiselect come esempio: va bene se marcato come esempio. | «(es. una composizione con componenti annidati)». |
| C11 | `SKILL.md:14` | bassa | `{skill-name}` inutilizzato. | Togli. |
| C12 | pre-pass | bassa | Stessi falsi positivi di D18. | Facoltativo. |

## pds-setup

| ID | File:riga | Gravità | Finding | Correzione proposta |
|---|---|---|---|---|
| S1 | intera skill | **alta** | Formato v6: scrive `_bmad/config.yaml`, `config.user.yaml`, `module-help.csv`. Il runtime v7 di questo repo (`bmad` 6.13, `setup.py`) legge `bmod.toml` e scrive `_bmad/config.toml`. | Migrazione a `bmod.toml` (Domanda 3); la skill sparisce. |
| S2 | `SKILL.md:84-92` | **alta** | `cleanup-legacy.py --also-remove _config --skills-dir {project-root}/.claude/skills`: cancella directory sotto `_bmad/` verificando solo `.claude/skills`, che in questo repo è la copia **indietro**; ignora `.agents/skills`. In un progetto v7 è un passo distruttivo senza scopo. | Togli il passo (con la migrazione). Nel frattempo, almeno: conferma esplicita prima di eseguirlo e `--skills-dir` dalla root di skill attiva. |
| S3 | `assets/module.yaml:19-41`, `SKILL.md:38-51`, `scripts/merge-config.py:19,124-160` | **alta** | Quattro variabili «single-select con un'opzione»: configurazione che non configura niente, con codice (`apply_fixed_values`, rifiuto con exit 1) e 24 test per mantenerla. Le vere variabili per-progetto (percorsi, pacchetti) mancano. | Sostituisci con le chiavi della Domanda 2; lo stack fisso diventa un presupposto dichiarato in `help.md`/`pre_install_message`. |
| S4 | `SKILL.md:35` | media | Dipendenza dalla sezione `#penpot-locale-e-server-mcp` del `README.md` del progetto. | La documentazione di Penpot locale + MCP va col modulo (`help/penpot.md` nel record del modulo). |
| S5 | `SKILL.md:40`, `assets/module.yaml:3,15` | media | «pipeline v3», «(AD-11, Story 2.28)», «design system del page builder». | Togli; descrizione: «Pipeline Penpot → codice di un design system React». |
| S6 | `SKILL.md:51` | media | «`pds-design` legge questi quattro valori»: anche `pds-code` li legge. | Se resta, «`pds-design` e `pds-code`». |
| S7 | `SKILL.md` (scan-path-standards) | bassa | 11 riferimenti `./assets/...`, `./scripts/...` (convenzione del template v6) e un esempio di percorso assoluto. | Irrilevante se la skill viene rimossa. |
| S8 | `scripts/` (scan-scripts) | bassa | Nessun test per `cleanup-legacy.py` e `merge-help-csv.py` (il test di `merge-config.py` c'è, il lint non lo riconosce per il nome con underscore). | Irrilevante se la skill viene rimossa. |
| S9 | `SKILL.md` | bassa | Lingua mista: template in inglese, sezioni di progetto in italiano. | Irrilevante se la skill viene rimossa. |

## bmad-git-flow

| ID | File:riga | Gravità | Finding | Correzione proposta |
|---|---|---|---|---|
| G1 | `SKILL.md:7-14` | **alta** | Il banner dice che la meccanica è «in parte superata» e chiede di «rivederla prima di applicarla». Ma `bmad-build` esegue `branch`, `commit`, `pr`, `finish` in automatico (`_bmad/custom/bmad-build.toml`): l'agente riceve istruzioni che si dichiarano inaffidabili senza dire quali. | Completa l'allineamento v7 (G2, G3) e togli il banner. |
| G2 | `SKILL.md:22,213,244` | **alta** | Percorsi v6 inesistenti: `initiative-page-builder/` con `prd.md, architecture.md, epics.md` (riga 22: lo SPEC è `spec-page-builder/SPEC.md`, l'architettura `architecture-page-builder-<data>/`, `epics.md` è in `archive-v6/`); `_bmad-output/initiative-page-builder/architecture.md` nel template della PR (riga 213); `tickets/{story_key}.md` (riga 244: il file di una story ora è `tickets/epic-*/tickets/story-*-plan.md`). | Aggiorna ai percorsi reali; nel template PR «l'architettura (`architecture-page-builder-*/`)». |
| G3 | `SKILL.md:23` | **alta** | Riga di tabella rotta: `` `.bmad/stories/active        | completed `` — il `|` dentro la cella spezza la tabella e la mappatura delle story manca del tutto. | `` `.bmad/stories/{active,completed}` `` → `_bmad-output/initiative-page-builder/tickets/epic-*/tickets/` (plan con `status` nel frontmatter). |
| G4 | `SKILL.md:147-154` vs storia dei commit | media | La tabella dice tipo `bmad` per `_bmad-output/` e `_bmad/custom/`; i commit reali usano `chore(bmad)[bmad:2.42]`, `docs(tickets)`, `fix(pds)`. Regola e pratica divergono; `skills/**` (la fonte delle skill) non è in tabella. | Decidi la regola e allinea: o il tipo `bmad` torna in uso, o la tabella documenta `chore(bmad)`/`docs(tickets)`; aggiungi una riga per `skills/**`. |
| G5 | `SKILL.md:30` | media | «`.claude/`, `.agents/`, e `.opencode/` contengono le definizioni delle skill»: `.opencode/` contiene solo `commands`, e la fonte vera è `skills/`, di cui le altre sono copie installate. | «La fonte delle skill di progetto è `skills/`; `.agents/skills` e `.claude/skills` sono copie installate e si committano». |
| G6 | `_bmad/custom/bmad-build.toml` vs `SKILL.md:224-234` | media | La procedura `finish` e il naming dei branch sono riscritti per intero nell'override di `bmad-build`: due fonti della stessa regola. | Nell'override: «esegui l'azione `finish` di `bmad-git-flow`», senza ricopiarne i passi. |
| G7 | `SKILL.md:16,71,85,135,218,248` | media | Il «Git & GitHub Collaboration Playbook» è citato per paragrafi (§2.1–§12.1) ma non è nel repo: nessuno può verificarli. | Metti il playbook in `docs/` e linkalo, o togli i numeri di paragrafo. |
| G8 | `SKILL.md:69-115` | media | L'azione `setup` (≈50 righe, una volta nella vita del repo) sta nel SKILL.md di 4,7k token caricato a ogni commit. | Spostala in `references/setup.md` (progressive disclosure). |
| G9 | `SKILL.md:180` | bassa | «that mismatch is exactly what happened the first time this was tried here». | Togli la frase; la regola `--base` esplicito basta. |
| G10 | `SKILL.md:26` | bassa | «`CLAUDE.md` doesn't exist yet»: il file di contesto del progetto è `AGENTS.md`. | «Il contesto agenti è `AGENTS.md`». |
| G11 | `SKILL.md:16,166` | bassa | «Claude Code is the only AI agent», `BMAD-Agent: claude-code`: il progetto gira anche su OpenCode. | «L'agente è quello della sessione»; il footer prende il nome reale. |
| G12 | `SKILL.md:119-122` | bassa | Prefissi ammessi `story/ fix/ chore/ experiment/`; esiste `test/pds-clean-slate`. | Aggiungi `test/` o dichiaralo non ammesso. |
| G13 | `SKILL.md:28` | bassa | `{{story_key}}` con doppie graffe, altrove `{story_key}`. | Uniforma. |

Nota sul pre-pass di git-flow: 11 «bare `_bmad` senza `{project-root}`» e «manca Overview/On Activation». Per una skill legata a questo repo i `_bmad/` nudi sono leggibili; si correggono gratis durante G2.

---

## Domanda 1 — Cronologia del progetto, file per file

**pds-design**
- `references/contract-rules.md:3` — «AD-1, AD-11 v3»
- `references/contract-rules.md:51` — «è il caso della 6 in questo branch» (**falso oggi**, D1)
- `references/contract-new.md:9` — `_bmad-output/spikes/penpot-ai-kit-2026-10-10/…` (spike + data)
- `references/contract-new.md:18` — «criterio di P3»
- `references/contract-new.md:27` — «(P4)»; esempio «`SCHEMA_VERSION` 6 → 7» (datato)
- `references/contract-from-design.md:15` — «(P3)»
- `references/contract-from-design.md:41` — «(P2)»
- `references/contract-from-design.md:46` — «(AD-5)»
- `references/contract-from-design.md:48` — «(Story 2.37)»
- `references/draw-component.md:10` — «(P4)»
- `references/draw-component.md:22` — «prova del 2026-11-29 sul Badge»
- `references/draw-component.md:54` — «lo chiude 2.37 o MS»
- `references/draw-component.md:55` — «cosa resta a MS o 2.37»
- `references/status-check.md:27` — «Story 2.29»
- `references/kit-wrappers.md:27-29` — «kit 0.5.1», «dalla 0.6.0 … non ancora verificato nel progetto», «osservato su Penpot 2.18.3» (conoscenza per versione: da tenere, riformulata come condizione)

**pds-code**
- `references/behaviour.md:35` — «Badge, ShopCard e Carousel sono della 2.31» (**falso oggi**, C4)
- `references/answers.md:73` — «oggi 2.18.3, misurata il 2026-11-02»

**pds-setup**
- `SKILL.md:40` — «La pipeline v3»
- `assets/module.yaml:15` — «pipeline v3 (AD-11, Story 2.28)»
- `scripts/merge-config.py:19` — «Fixed configuration (Story 2.28)»
- copie installate `.agents/` e `.claude/`, `assets/module.yaml:11-12` — «pds-code arriva con la Story 2.29» (solo nelle copie)

**bmad-git-flow**
- `SKILL.md:7` — «Aggiornato alla migrazione v6→v7 (2026-10-29)»
- `SKILL.md:8-14` — tutto il banner sul flusso v6 superato
- `SKILL.md:180` — «exactly what happened the first time this was tried here»
- `SKILL.md:233` — «Tracking (v7)» (innocuo: descrive il formato, non un momento)

Regola proposta: nel testo delle skill resta solo ciò che è vero finché il codice non cambia. Provenienza e date vanno nei commit o nella documentazione; le condizioni di versione si scrivono come condizioni («su Penpot < 2.20»).

## Domanda 2 — Valori di page-builder nel testo

Distinzione chiave emersa dai `package.json`: `packages/scripts`, `packages/tokens`, `packages/ui` sono `@penpot-ds/*` (si sposteranno col repo DS); `packages/contracts` è `@app/contracts` (resta al progetto consumatore). Ne segue:

| Valore | Dove | Destino | Perché / come |
|---|---|---|---|
| `packages/contracts/src/{components,sections}/<nome>.ts`, `registry.ts`, `index.ts`, `schema-version.ts`, `tests/contracts.fingerprint.json`, `tests/components.test.ts`, `tests/section.test.ts`, `src/contract.ts` | pds-design: SKILL:21,30; contract-rules:9-13,48; contract-new:3,27; contract-from-design:44,56; structure-diff:9,22,26; draw-component:7,10 · pds-code: verify:7,31; gate:23 | **config** `contracts_dir` (default `{project-root}/packages/contracts`) | È del progetto. I nomi dei file *dentro* la radice sono la convenzione imposta dal nucleo: restano scritti, relativi a `contracts_dir`. |
| `@app/contracts` (`pnpm --filter`) | contract-new:35; contract-rules:41,51,52; structure-diff:28 | **config** `contracts_package` | Nome del pacchetto del progetto. |
| `packages/scripts/src/core/rendering.ts`, `core/naming.ts`, `penpot/README.md`, `penpot/read-component.ts`, `penpot/group-variants.ts` | contract-from-design:21,45,52; contract-rules:38,61; structure-diff:15,37; draw-component:7,11,35,46 | **esporre dal nucleo** (non config) | Sono interni del nucleo, che va col modulo. Meglio che la skill chieda al server `pds` (assi di rendering, `PART_KEY`, ordine delle proprietà) invece di leggere file a un percorso. Dove serve solo come spiegazione, «il nucleo». |
| `packages/scripts/collaudo/README.md`, `packages/scripts/tests/server/generated-files.test.ts` | answers:72-73; gate:22 | **va col modulo** | Riferimento interno al repo DS: percorso relativo alla radice del nucleo, non config del consumatore. |
| `packages/tokens/src` (`theme.css`, `themes/`, `fonts.css`, `tokens.generated.ts`), `packages/tokens/package.json` | pds-code: SKILL:8; theme-extract:3,21-29,37; gate:20 · pds-design: theme-base:3,7,25; theme-variant:38; contract-rules:63 · pds-setup: module-help.csv:10 | **config** `tokens_dir` | Destinazione di `extract_theme`; meglio ancora se la legge lo strumento stesso dalla config, così la skill non la ripete. |
| `@penpot-ds/tokens`, `@penpot-ds/ui` | theme-extract:27,29 | **config** `tokens_package`, `ui_package` | |
| `packages/ui/src/domains/<nome>/` | pds-code: SKILL:8; generate:3; align:18-19 · pds-design: contract-rules:63 | **config** `ui_components_dir` | Destinazione di `generate_component`. |
| test `packages/ui/src/styles/*.test.ts`, `domains/stories-axe.test.tsx` | gate:18-21,32 | **documentazione del pacchetto UI**, non della skill | Vedi C6. |
| `packages/ui/src/editor/dropdown-menu.test.tsx` | behaviour:22 | **esempio generico** | C7. |
| `pnpm --filter storybook dev` | generate:24 | **config** `storybook_command` (default così) | |
| `_bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md` | behaviour:15 | **config facoltativa** `a11y_baseline` | C3. |
| `_bmad-output/spikes/penpot-ai-kit-2026-10-10/recipes/` | contract-new:9 | **asset del modulo** (`pds-design/assets/recipes/`) | D9. |
| `README.md#penpot-locale-e-server-mcp` | pds-setup SKILL:35 | **documentazione del modulo** | S4. |
| `http://localhost:9001/mcp/stream` | pds-design SKILL:28; pds-code SKILL:31; pds-setup SKILL:36 | **togli** (sta in `.mcp.json`) | D12. |
| namespace plugin data `pagebuilder` | ovunque in pds-code/answers e pds-design | **va bene com'è** | È una costante del nucleo, scritta nei file Penpot già esistenti; cambiarla rompe i dati. Va nominata una volta come «il namespace del nucleo». |
| «page builder», «editor», «chi compone la pagina» | descrizioni SKILL:3,8 di design/code; module.yaml:3 | **generico** nelle descrizioni; il concetto di «editor» **va bene com'è** | Il contratto descrive le scelte di un editor: se tutti i progetti consumatori sono page builder resta; nelle descrizioni basta «design system». |
| **Multiselect** (+ Trigger, Panel, Option, Checkbox, `search`) | contract-from-design:25,45,48; draw-component:7,21,27,44; generate:7 | regola → **togli/generalizza**; esempio → **esempio generico** | `contract-from-design:48` e `draw-component:27` sono decisioni di progetto scritte come regole (D5, D14); l'elenco per contratto di `draw-component:7` copia `rendering.ts` (D10). Come esempio («es. `Multiselect / open=true, …`») va bene. |
| **Chip** (`removable`, `Chip / size=md`) | contract-from-design:9,25,45; draw-component:7 | **esempio generico** | Accettabile come esempio. |
| **Alert** | contract-rules:17-30; contract-from-design:7,25 | **va bene com'è** | Buon esempio minimo e autoesplicativo. |
| **Carousel** (`perView`, `sections/carousel.ts`) | contract-rules:33; contract-from-design:7; draw-component:21; contract-new:9,20 | esempio **va bene**; `sections/carousel.ts` come modello → **generico** («una sezione esistente in `<contracts_dir>/src/sections/`») | |
| **Badge** | draw-component:22; pds-code verify:7; behaviour:35 | **togli** (22, 35) / **esempio ok** (verify:7) | Le prime due sono cronologia. |
| **ShopCard** | behaviour:35 | **togli** | C4. |
| `SCHEMA_VERSION` 6/7 | contract-rules:51; contract-new:27 | **togli** | D1, D6. |

Chiavi di config che ne risultano (proposta): `contracts_dir`, `contracts_package`, `tokens_dir`, `tokens_package`, `ui_components_dir`, `ui_package`, `storybook_command`, `a11y_baseline` (facoltativa). Se `extract_theme` e `generate_component` leggono loro `tokens_dir` e `ui_components_dir`, le skill ne citano solo il nome.

## Domanda 3 — Formato del modulo

**Sì, va migrato.** Il runtime di questo repo è già v7: `bmad` (6.13) installa i moduli da `bmod.toml` (`bmod-method`, `bmod-core-tools`), scrive le risposte in `_bmad/config.toml` `[modules.<code>]` e la cartella `_bmad/pds/config.yaml` che esiste oggi è proprio l'avanzo per-modulo che v7 considera legacy. pds è l'unico modulo, con gitflow, ancora nel formato del vecchio installer (`<code>-setup` + `module.yaml` + `module-help.csv` + script di merge).

**Cosa comporta**

1. **Un record del modulo** `skills/bmod-pds/`: `SKILL.md` (stub «Required bmod metadata. Never invoke this skill»: rimanda a `bmad setup pds`) e `bmod.toml` con `[bmod]`: `code = "pds"`, `version`, `update_source = "github:<org>/<repo-ds>/skills"`, `skills = ["pds-design", "pds-code"]`, `required_skills = ["bmad"]`, `config_questions`, `pre_install_message` / `post_install_message`.
2. **Ogni skill** riceve un `bmod.toml` con `[skill] bmod = "bmod-pds"` e `source`.
3. **`pds-setup` sparisce**, con `merge-config.py`, `merge-help-csv.py`, `cleanup-legacy.py` e i 24 test. Il setup è `bmad setup pds`.
4. **La configurazione cambia natura.** `config_questions` accetta solo `key`, `prompt`, `default` e `scope` (`team` | `user`): non c'è `single-select` né il rifiuto dei valori. Le quattro costanti (react, base-ui, tailwind-v4, fontsource) non possono più essere «config rifiutante». È un'occasione: diventano un presupposto dichiarato nel `pre_install_message`, e le domande diventano le chiavi vere della Domanda 2 (radici e pacchetti, con default uguali al layout attuale di page-builder, così qui non cambia niente).
5. **Le skill leggono la config v7**: `resolve_config.py` su `modules.pds` invece di `_bmad/config.yaml` (D2, C1). Il cancello delle quattro costanti va sostituito o tolto (D3).
6. **L'aiuto passa da `module-help.csv` a `help/help.md`** nel record del modulo (letto da `knowledge.py`): le voci TB…GA si descrivono lì. Ci può andare anche la guida a Penpot locale + MCP oggi nel README di progetto (S4).
7. **Migrazione delle installazioni esistenti**: un `retired.toml` con `removed = ["pds-setup"]` fa togliere la skill a `bmad setup`; i valori in `_bmad/config.yaml` `pds:` e la cartella `_bmad/pds/` vanno spostati o rimossi (un `migration-1.toml` del modulo, oppure a mano in questo repo, essendo l'unico consumatore oggi).
8. **Distribuzione**: `skills/.claude-plugin/marketplace.json` perde il plugin `pds` qui e lo guadagna il repo DS; nei progetti consumatori l'installazione diventa `npx skills add <repo-ds>` + `bmad setup pds`.
9. **Costo**: basso sul codice (si tolgono ~1.400 righe di script e test), medio sul testo (Domanda 2 va fatta insieme, altrimenti le domande di config non hanno niente da configurare).

**bmad-git-flow**: essendo legata a questo repo, non le serve un modulo. `assets/module.yaml`, `assets/module-help.csv`, il plugin `gitflow` nel marketplace e `_bmad/gitflow/` si possono togliere: resta una skill di progetto in `skills/`, installata come le altre (eventualmente con un `bmod.toml` `[skill]` standalone se si vuole che `bmad` la veda nello stato).

## Ordine consigliato delle correzioni

1. D1, C4, G2, G3: fatti falsi o rotti, pochi minuti, rischio reale.
2. Domanda 3 + Domanda 2 insieme (S1–S3, D2–D4, C1–C3): è la stessa modifica vista da due lati.
3. Cronologia (Domanda 1) e duplicazioni (D10, D11, C8, C9, G6) in un solo giro di pulizia del testo.
4. Reinstallare le copie (`.agents/`, `.claude/`) dalla fonte dopo le modifiche.
