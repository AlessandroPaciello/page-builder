---
date: 2026-12-08
verdict: accepted-with-open-items
criteria: declared
headless: false
---

# Retrospettiva — Epica 1 di initiative-design-system: il design system come progetto separato

## Epic summary

- Epica: `epic-design-system-come-progetto-separato` (initiative-design-system). L'iniziativa attiva in configurazione è initiative-page-builder e non è stata usata.
- Range del diff: `348c57f..0255b99`: 31 commit, nessun merge (`git_evidence.py`). Il punto di partenza è la `baseline_revision` dello spike 1.1. La fine è l'ultimo commit di chiusura della 1.11.
- Ticket: 12 su 12 `done` (`tickets.py status initiative-design-system`). La 1.1 è lo spike. La 1.7 è chiusa senza plan, assorbita dalla 1.5 (Decision del 2026-12-07 nelle Notes dell'epica). La 1.12 è entrata durante l'epica, tra la 1.9 e la 1.10. `pending_stories`: vuoto.
- PR: #157 (1.1), #162–#169, #178 (1.10), #179 (1.11). Per tutte i check `ci`, `docker` e `secrets` sono SUCCESS; per #178 e #179 anche `pds-isolation` (`gh pr view`).
- Evidenze disponibili: envelope dell'epica con Done when, 10 plan, report dello spike, `deferred-work.md`, CI su GitHub, stato del repo a `0255b99`.
- Evidenze mancanti:
  - log di sessione: l'analisi delle lezioni di processo si basa solo su plan e Decision;
  - retrospettiva precedente: è la prima epica dell'iniziativa;
  - `sprint-status.yaml`: v7 non lo usa, e lo stato viene dai plan.

## Findings

### Spec ↔ implementazione

- **F1, deviazione accettata.** Il ticket 1.4 («I percorsi di scrittura della pipeline vengono dalla configurazione», PR #164) dice «con default uguali al layout attuale», ma la decisione 1.3 vuole le chiavi senza default nel codice. I «default» sono i valori committati nel `package.json` di page-builder (`story-i-percorsi-…-plan.md:28`). La stessa formula è rimasta nel Done when dell'epica 3, che va riallineato (vedi le azioni).
- **F2, da sapere.** Il campo `pds` esiste due volte: in `package.json:13` (page-builder come consumatore, con `a11y_baseline`) e in `pds/package.json:9` (il DS su sé stesso, con le fixture `@penpot-ds/test-contracts`). La root attiva si sceglie con `PDS_ROOT`, e gli script della root lo impostano vuoto o a `$PWD` a seconda del comando (`package.json`, scripts `check-types`/`test`/`storybook`). È coerente con R5 («una root esplicita»), ma l'epica 3 deve sapere che la fonte unica vale *per root*. Nessuna modifica al codice: i due campi hanno ruoli diversi, e unirli romperebbe la verifica di isolamento, che ha bisogno di `pds/package.json`. Va solo riscritto il Done when dell'epica 3 (azione 5).
- **F3, accettata.** «Editor verde» (R8) non ha un controllo end-to-end: la CI fa `build`, `build-storybook` e `test` (`.github/workflows/ci.yml:75-99`), senza e2e. L'editor è coperto da build e test di `apps/web` e `packages/ui` (`@app/ui`). Il controllo a video di Storybook c'è solo nella 1.9 (`plan:119`) e nella 1.11.

### Crescita e dimensioni

- **F4, rinvio.** `pds/packages/scripts/src/core/verify.ts` ha 1138 righe. In questa epica è stato *spostato*, non è cresciuto: ha 1138 righe aggiunte in un solo commit, cioè uno spostamento senza rinomina rilevata. È il file di regole più grande del nucleo, e l'epica 2 (assi riferiti fra contratti, field obbligatori per valore d'asse) lo dovrà toccare.
- Altri file con molte modifiche: `tests/adapters/mcp/server.test.ts` (+786) e `scripts/check-boundaries.mjs` (+490). Sono test e gate cresciuti con la 1.12, quindi attesi.

### Voci aperte (da `_bmad-output/initiative-page-builder/deferred-work.md:485-498`)

- **F5, skill `pds-*` con percorsi e comandi vecchi.** Verificato ora: `pnpm --filter @penpot-ds/ui test` dalla root stampa «No projects matched» ed **esce 0**. Fa lo stesso `pnpm --filter storybook dev`. In `skills/pds/` ci sono 37 righe con percorsi `packages/{scripts,ui,tokens}`, `apps/storybook`, `src/penpot/`, `tests/server/` o `--filter`. Esempi: `pds-code/references/gate.md:18-22`, `pds-code/SKILL.md:8` e `pds-setup/assets/module-help.csv:10`. È un **falso verde attivo**: chi usa `pds-code` ET o GA oggi vede passare una verifica che non ha eseguito niente. Il meccanismo: dalla 1.9 i pacchetti stanno nel workspace separato `pds/`; un `pnpm --filter` lanciato dalla root non li trova, pnpm stampa «No projects matched» ed esce 0, e l'agente legge lo 0 come test passati. La correzione minima è puntare i comandi a `pds/` (`pnpm --dir pds …`) o usare il `pnpm test` della root. Il rischio c'è solo se si usa `pds-code` prima dell'epica 3. **Corretto il 2026-12-08 su `develop`**: in `pds-code/references/theme-extract.md` e `generate.md` (e nelle copie in `.agents/` e `.claude/`), i tre comandi che uscivano 0 ora puntano a `pds/`. `PDS_ROOT="$PWD" pnpm --dir pds --filter @penpot-ds/ui gates` esegue 51 test. Gli altri percorsi vecchi nel testo restano all'epica 3.
- **F6, `core/verify.ts` da spezzare.** Vedi F4.
- **F7, `verify_component` su `badge` mai provato dal vivo** con i contratti caricati da configurazione. Il percorso è coperto da test con sostituti in memoria (`tests/app/verify-component.test.ts`), non contro Penpot.
- **F8, `Domains/Checkbox` mostra solo un trattino.** Verificato: in `pds/packages/ui/src/domains/checkbox/Checkbox.styles.ts` `check` e `dash` sono `cva("")`, e `root` non ha dimensioni. Nel TSX `check` e `dash` sono `div` vuoti (`Checkbox.tsx:15-16`). Sono icone senza resa. È lo stesso difetto della voce «icone disegnate come path con solo tratto diventano `div`» (`deferred-work.md`, Story 2.29, prova live). Non nasce da questa epica: il file è `@generated` ed era così prima dello spostamento.

### Lenti di review sul diff

- **Ambito ridotto.** `bmad-review` non è stato eseguito sul diff dell'epica, che conta circa 15k righe aggiunte di cui 5,5k di lockfile. Ogni PR ha avuto la sua review (sezioni di review nei plan). I confini tra story sono stati controllati solo attraverso i gate eseguiti ora: isolamento, confini e test di rigenerazione. Nessun finding da quel controllo.

## Behavior verification

Eseguito il 2026-12-08 su `develop` a `0255b99`:

| Controllo | Esito |
|---|---|
| `bash scripts/check-pds-isolation.sh` (copia in mktemp fuori dal repo, poi install `--frozen-lockfile`, build, check-types, lint, test) | **verde**: 40 file di test e 764 test passati, 20 saltati (i `*.live.test.ts` di Penpot) |
| `tests/regenerate-other-root.test.ts` dentro la copia isolata | verde |
| `PDS_ROOT=$PWD pnpm --dir pds gates` (gate del tema sui valori di page-builder) | verde: 4 task, 133 test |
| `pnpm check-types` / `pnpm lint` dalla root | verde / verde |
| `pnpm build` / `pnpm test` dalla root | **rosso in locale per l'ambiente**: «Invalid environment variables» (`web#build` su `/dashboard`, `@app/auth` integration). Mancano variabili d'ambiente e DB, e Docker non c'è. Non dipende dall'epica. Le stesse fasi sono verdi in CI su ogni PR dell'epica |
| CI su GitHub, PR #162–#169, #178, #179 | tutte SUCCESS; `pds-isolation` SUCCESS su #178 e #179 |
| `pnpm --filter @penpot-ds/ui test` dalla root (comando citato dalle skill) | esce 0 senza eseguire niente (F5) |

## Previous-retro follow-through

Non ci sono action item da verificare: è la prima retrospettiva di initiative-design-system, e v7 non ha `sprint-status.yaml`.

## Action items (proposte: le applica una persona)

1. **Epica 3, prima story: le skill `pds-*` non danno più falsi verdi.** Sostituire percorsi e comandi con le chiavi lette da `read_config` e con comandi `pnpm --dir <root di pds>`. Aggiungere un controllo che fallisce se un comando citato da una skill non trova pacchetti: ad esempio `--fail-if-no-match` di pnpm (da verificare sulla 10.33) o un test che esegue i comandi citati. Comprende `module-help.csv`. Owner: Sofia (epica 3) → bmad-build.
2. **Epica 2, prima story o story abilitante: spezzare `core/verify.ts`** prima di aggiungere le regole del contratto di componente. Owner: epica 2.
3. **Epica 2: provare dal vivo `verify_component` su `badge`** (o sul primo componente di libreria) col server che carica i contratti da configurazione. Va dentro il `verify` della story che introduce il contratto di componente. Owner: epica 2.
4. **Epica 2: Checkbox (F8).** Va nella story della convenzione delle icone, con la Checkbox come caso di prova: `check` e `dash` sono icone. Correggere il disegno in Penpot o il generatore, non il file `@generated`. Owner: epica 2.
5. **Riconciliare il Done when dell'epica 3**: «default uguali al layout attuale» diventa «`bmad setup pds` scrive nel campo `pds` i valori del layout attuale; nel codice e nelle skill nessun default». La fonte unica è il campo `pds` della root attiva (F1, F2). Owner: Sofia.
6. **Epica 6: test end-to-end dell'editor di page-builder (`apps/web`) nel `verify`.** Va provato che l'editor si apre e mostra i blocchi col tema dopo il passaggio al pacchetto pubblicato, con un test end-to-end o almeno a video. Oggi la CI prova l'editor solo con build e unit test (F3). Non riguarda bmad-ui, che ha il suo criterio nell'epica 5. Owner: Sofia (epica 6).
7. **Lezione di processo.** Due story (1.7 e 1.12) sono cambiate a epica in corso, e diverse Decision hanno spostato lavoro dalla 1.5 e dalla 1.8 alla 1.9. Ha funzionato perché ogni spostamento è stato scritto nelle Notes il giorno stesso. Va mantenuto. Un ticket «sposta tutto» ad alto rischio (1.9) ha raccolto tre code di lavoro: nella prossima epica è meglio tenere separato lo spostamento dal cambio di comportamento.

## Acceptance verdict

**accepted-with-open-items**. I criteri sono quelli dichiarati nel Done when dell'epica.

| Done when | Prova |
|---|---|
| `pds/` con workspace, lockfile e `turbo.json` propri, fuori dai glob della root | `pds/pnpm-workspace.yaml`, `pds/pnpm-lock.yaml`, `pds/turbo.json`; i glob in `pnpm-workspace.yaml` sono solo `apps/*` e `packages/*` ✔ |
| Rigenera tema e un componente da una root diversa, CI verde | `regenerate-other-root.test.ts` verde nella copia isolata; CI #178 e #179 verdi ✔ |
| Nessun percorso di page-builder nel codice di `pds/` | grep su `pds/packages/*/src` e `pds/apps/storybook`: solo commenti; gli `apps/storybook` trovati sono interni a `pds/` ✔ |
| Verifica di isolamento in CI | job `pds-isolation` (`ci.yml:119`), verde in CI e ora in locale ✔ |
| Il server dichiara la root e legge il campo `pds` | `main.test.ts`: «read_config dà la root di pds/», `PDS_ROOT` valida o relativa ✔ |
| page-builder verde con `link:` dopo ogni spostamento | `packages/ui/package.json:17-18` usa `link:`; CI verde su ogni PR. In locale build e test sono rossi solo per l'ambiente (vedi sopra) ✔ con riserva sull'e2e (F3) |
| Ogni strumento provato con sostituti in memoria e confini rossi su import esterni | 8 strumenti (`adapters/mcp/tools.ts:26-33`) e 8 test di caso d'uso in `tests/app/` più `tools.test.ts`; `check-boundaries.test.ts` prova il rosso ✔ |

Voci aperte che non bloccano: F5, F6, F7 e F8, nelle epiche indicate sopra. Nessuna tocca un criterio dell'epica 1.

## Open questions

- Nessuna. F5 (comandi delle skill) è stato corretto subito, con un commit su `develop`, per scelta dell'utente: una modifica piccola si fa direttamente, una grande si programma.
