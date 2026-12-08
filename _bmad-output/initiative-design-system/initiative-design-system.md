---
type: initiative
title: "Design system come libreria importabile"
sources:
  - _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
  - _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md
companions: []
risk: medium
tracker_id: "2"
remote: "https://github.com/AlessandroPaciello/page-builder/milestone/2"
---

# Design system come libreria importabile

## Description

Il design system oggi vive dentro page-builder: la pipeline pds (`packages/scripts`), i token (`packages/tokens`), i componenti (`packages/ui/src/domains`) e Storybook sono pacchetti privati del monorepo, con i percorsi scritti nel codice. Questa iniziativa li porta in due tempi: prima in un progetto separato e isolato dentro questo repo (cartella `pds/`, con un workspace pnpm tutto suo), che pubblica un pacchetto di componenti; poi, a progetto assestato, in un repo dedicato. page-builder e bmad-ui diventano progetti che usano il pacchetto, e bmad-ui è il primo. Con la pipeline si spostano anche le skill `pds-design` e `pds-code`, e il modulo pds passa dal formato v6 (`pds-setup`, `module.yaml`) al formato v7 (`bmod.toml`, installabile con `bmad setup pds`); il loro testo oggi dà per scritti percorsi e pacchetti di page-builder, che diventano chiavi di configurazione del modulo. I requisiti si scrivono dal report dello spike 2.44 dell'iniziativa page-builder e dalle note qui sotto.

## Outcome

bmad-ui costruisce il suo catalogo dal proprio wireframe usando pds come strumento, e un progetto ospite installa il pacchetto pubblicato e mostra i componenti con il loro tema, senza adottare la pipeline pds né Tailwind v4.

## Requirements

Gli id citati sono quelli del report dello spike 2.44 («spike», con le risposte (a) e (b) e le osservazioni P) e della review delle skill pds («review»).

- R1 (spike (b)1): i punti in cui la pipeline scrive o scansiona tema e componenti (cartella dei token e dei componenti, file generati, comando di rigenerazione) si leggono dalla configurazione del progetto; nel codice di `pds/` nessun percorso di page-builder. Si dimostra con la pipeline che rigenera tema e un componente da una root diversa da quella di page-builder.
- R2 (spike (b)2): gli import nei file generati (utility `cn`, variante, tipi di Storybook, profondità delle cartelle per componente) sono una convenzione dichiarata dal progetto, non scritta nel generatore. Si dimostra con un componente generato che compila con la convenzione del DS e con una diversa.
- R3 (spike (b)3, P1, P2): i registri di default (classificazione dei field, assi di rendering, ordine di build, raggruppamento, server) si passano come parametro; un test non richiede di sostituire moduli. Si dimostra con i test della pipeline senza `vi.mock` sui registri.
- R4 (spike (b)4): il pacchetto dei contratti e la sua radice sono del progetto consumatore e la pipeline li riceve da configurazione (`contracts_dir`, `contracts_package`); i nomi dei file dentro la radice restano convenzione del nucleo. Si dimostra con una pipeline che scrive i contratti in un pacchetto con nome diverso da quello di page-builder.
- R5 (spike (b)5, P9): il server `pds` lavora su una root esplicita che sa dichiarare, e skill e server leggono le chiavi da una fonte unica. Si dimostra con uno strumento che restituisce la root attiva e con lo stesso valore letto da skill e server.
- R6 (spike (b)6, P18): i gate del tema (ruoli, font, coppie minime di contrasto, accessibilità delle story, Storybook) tengono le regole nel progetto e prendono i valori dal consumatore. Si dimostra con un gate verde su un tema che non è quello di page-builder.
- R7 (spike (a), P32, P33, P42): ogni componente di libreria ha un contratto di componente (assi, field, slot) versionato con la semver del pacchetto, senza fingerprint; un contratto può riferirsi all'asse di un altro e dichiarare field obbligatori per un valore d'asse; il contratto dell'editor lo richiama. Si dimostra con un componente di libreria che non è un blocco dell'editor e non ha `SCHEMA_VERSION`.
- R8 (spike P27): esiste una convenzione per le icone nei componenti: un pacchetto di icone dove si sceglie il nome. Si dimostra con un componente che mostra un'icona scelta per nome.
- R9 (review Domanda 2): le skill `pds-design` e `pds-code` non contengono percorsi né nomi di pacchetto di page-builder: radici e pacchetti vengono dalle chiavi del modulo (`contracts_dir`, `contracts_package`, `tokens_dir`, `tokens_package`, `ui_components_dir`, `ui_package`, `storybook_command`, `a11y_baseline` facoltativa), con default uguali al layout attuale. Si dimostra cercando percorsi e nomi di page-builder nel testo delle skill senza trovarne.
- R10 (review Domanda 3): il modulo pds è nel formato `bmod.toml` (record del modulo, `bmod.toml` per skill, help, `retired.toml` con `pds-setup`) e si installa con `bmad setup pds`; `pds-setup` non esiste più. Si dimostra installando il modulo su un progetto vuoto.
- R11: il progetto `pds/` è isolato: copiato in una cartella vuota fuori dal repo, installa, compila e passa i test senza vedere altro. Si dimostra con una verifica nella CI.
- R12: il pacchetto è pubblicato con JS, tipi, CSS compilato, tema e contratti di componente; i contratti si importano da un ingresso separato e chi importa un componente non li porta con sé; react e base-ui li fornisce il progetto ospite, che non adotta Tailwind v4. Si dimostra con un progetto ospite che lo installa, mostra un componente col tema e legge il contratto di quel componente.
- R13 (spike P41; Decision 2026-12-08): bmad-ui, con BMad e il modulo pds installati, legge i componenti dal suo wireframe, li costruisce in un suo file Penpot di design system e li genera con pds nel proprio repo, con la palette `status-*` e le card fluide decise nello spike; non usa il pacchetto pubblicato. Si dimostra con la build di bmad-ui che rende i componenti del suo catalogo col tema.
- R14: page-builder usa il pacchetto pubblicato al posto del `link:` verso `pds/` e l'editor continua a funzionare; nessuna copia parallela. Si dimostra con test e build dell'editor sul pacchetto pubblicato.
- R15: il design system vive in un repo dedicato, con la storia git di `pds/`, il contesto BMad e il devcontainer installati, le issue aperte trasferite e la CI verde. Si dimostra con la CI verde nel repo nuovo, con page-builder che lo usa come pacchetto pubblicato e bmad-ui che usa pds dal repo nuovo.
- R16: durante lo spostamento page-builder usa i pacchetti di `pds/` con `link:` e la sua CI resta verde, senza copia parallela. Si dimostra con build, test ed editor di page-builder verdi dopo ogni spostamento.
- R17: la pipeline tiene le regole separate dagli accessi esterni (Penpot, disco, MCP), senza cambiare il comportamento degli strumenti. Si dimostra con ogni strumento provato con sostituti in memoria al posto di Penpot, disco e server MCP, e con un controllo nella CI che diventa rosso se una regola importa un accesso esterno.
- R18 (spike 2.44, osservazioni *bug pds*: P17, P19, P23, P24, P28, P30 e seguenti; Decision 2026-12-08): un catalogo nuovo ottiene da pds tema, scaffold e story corretti senza ritocchi a mano, e il server `pds` non usa mai in silenzio contratti cambiati. Si dimostra con i test rosso/verde di ogni correzione e con le story `@generated` di un componente dello spike che sostituiscono quelle scritte a mano.
- R19 (page-builder R3; Decision 2026-12-08): il catalogo di page-builder nella libreria è completo, Carousel compreso, e conforme alla a11y baseline. Si dimostra con axe verde su ogni story generata e con la verifica di isolamento di `pds/`.

## Constraints

- C1: una sola libreria UI; page-builder non ne tiene una copia parallela (envelope).
- C2: il namespace plugin data `pagebuilder` nei file Penpot non si rinomina: è una costante del nucleo scritta nei file esistenti (review Domanda 2).
- C3: i contratti dell'editor e `@app/contracts` restano al progetto consumatore; il DS li raggiunge solo da configurazione (review Domanda 2).
- C4: lo stack react, base-ui, tailwind-v4, fontsource è un presupposto dichiarato del modulo, non una configurazione rifiutante (review Domanda 3).
- C5: `pds/` non entra nei glob del workspace della root e non condivide `catalog:` né `@app/config` con page-builder.
- C6: ogni lettura, verifica e scrittura di file generati passa da uno strumento MCP; la skill tiene il giudizio e le conferme (review, punti di forza).

## Done when

- Il progetto `pds/` esegue la pipeline pds (tema e almeno un componente rigenerati) con la CI verde, senza percorsi di page-builder nel codice. Una verifica nella CI lo prova: copiato in una cartella vuota fuori dal repo, installa, compila e passa i test senza vedere altro.
- Il pacchetto è pubblicato (JS, tipi, CSS compilato e tema), con react e base-ui forniti dal progetto ospite.
- bmad-ui, con BMad e il modulo pds installati, costruisce dal suo wireframe un catalogo suo in Penpot e la sua build rende quei componenti col tema.
- page-builder usa il pacchetto al posto dei suoi domini e token locali, con l'editor che continua a funzionare.
- Il design system vive in un repo dedicato, con la storia git del progetto `pds/`, il contesto BMad e il devcontainer installati, le issue aperte trasferite e la CI verde; page-builder lo usa come pacchetto pubblicato e bmad-ui usa pds dal repo nuovo.
- Le skill `pds-design` e `pds-code` nel progetto del design system non contengono percorsi né nomi di pacchetto di page-builder: radici e pacchetti vengono dalle chiavi di configurazione del modulo (`contracts_dir`, `contracts_package`, `tokens_dir`, `tokens_package`, `ui_components_dir`, `ui_package`, `storybook_command`, `a11y_baseline` facoltativa, più le radici di scansione e la root del server `pds`, nomi da definire), con default uguali al layout attuale; skill e server `pds` leggono i valori dalla stessa fonte.
- Il modulo pds è nel formato `bmod.toml` (record del modulo, `bmod.toml` per skill, `help/help.md`, `retired.toml` con `pds-setup`) e si installa con `bmad setup pds`; `pds-setup` non esiste più.

## Boundaries

- Fuori: l'editor del page builder (`packages/ui/src/editor`), i blocchi Puck e le composizioni dell'editor: restano in page-builder.
- Fuori: il lavoro dentro bmad-ui oltre all'installazione di BMad e pds e al suo catalogo (le sue schermate e i suoi flussi).
- Fuori: `bmad-git-flow` e il suo plugin `gitflow`: restano skill di progetto di page-builder.
- Fuori: `_bmad/`, `docs/` e il devcontainer: restano alla root del repo e servono a entrambi i progetti finché il design system non si trasferisce.
- Touch point: `skills/pds/*` e il plugin `pds` in `skills/.claude-plugin/marketplace.json` di page-builder: restano dove sono durante la prima fase, passano al repo dedicato nell'epica di trasferimento. Non confondere la cartella `pds/` (il progetto) con `skills/pds/` (il modulo).
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/scripts`, `packages/contracts` di page-builder — `packages/contracts` (`@app/contracts`) resta però al progetto consumatore: il design system lo raggiunge solo da `contracts_dir` e `contracts_package`. Oggi dell'epica `epic-design-system-token-e-componenti-da-penpot`; il passaggio di proprietà è assegnato dalle epiche di questa iniziativa.
- Must not change: una sola libreria UI; page-builder non ne tiene una copia parallela.
- Must not change: il namespace plugin data `pagebuilder` nei file Penpot (costante del nucleo: rinominarlo rompe i dati esistenti).

## References

- spike — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri.md (il suo report è l'input dei requisiti)
- initiative — _bmad-output/initiative-page-builder/initiative-page-builder.md, section Boundaries (touch point del design system)
- companion — _bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md
- design — https://github.com/AlessandroPaciello/bmad-ui (primo progetto ospite)

## Notes

- Decision: 2026-12-06 — iniziativa a sé accanto a page-builder, non un'epica di page-builder né sotto un'iniziativa padre: ha un risultato diverso (un pacchetto pubblicato) e più utilizzatori. Si divide in epiche dopo lo spike 2.44.
- Decision: 2026-12-06 — i ticket restano su GitHub Issues di `AlessandroPaciello/page-builder` finché il repo del design system non esiste. L'iniziativa attiva resta `initiative-page-builder` finché lo spike non è chiuso.
- Decision: 2026-12-06 — il design system nasce come progetto separato dentro questo repo e si trasferisce in un repo dedicato alla fine: così restano il contesto BMad, il devcontainer e i ticket, e la portabilità si prova prima di spostare.
- Decision: 2026-12-06 — il progetto sta in una cartella al primo livello, `pds/`, con workspace pnpm, lockfile e `turbo.json` propri; non entra nei glob del workspace della root, per non condividere il `catalog:` né `@app/config` e rendere l'isolamento reale. Il catalogo delle versioni che gli servono si copia nel suo workspace. page-builder lo usa con `link:` finché non c'è il pacchetto pubblicato.
- Decision: 2026-12-06 — l'epica 1 apre con uno spike su `link:` + Next 16 + Turborepo; se un pacchetto fuori dal workspace si compila, i pacchetti si spostano in `pds/` e page-builder li usa con `link:` e resta verde (R16); l'epica 6 passa solo dal `link:` al pacchetto pubblicato (R14).
- Decision: 2026-12-06 — divisione in sette epiche, approvata: (1) il design system come progetto separato; (2) il contratto di componente e le icone, staccate dall'epica 1 perché hanno un esito distinto e già usabile (R7, R8); (3) il modulo pds; (4) il pacchetto pubblicabile; (5) bmad-ui adotta; (6) page-builder passa al pacchetto; (7) trasferimento in un repo dedicato. Percorso di prova: lo spike sul CSS (b) in testa all'epica 4, senza prerequisiti e in parallelo con l'epica 1; bmad-ui prima di page-builder. L'epica 1 aspetta page-builder 2.46 e 2.54, che stanno in un'altra iniziativa.
- Open question: server `pds` — come lo usano i progetti ospite dopo il trasferimento: `bin` del pacchetto (stessa semver dei componenti, root e chiavi da configurazione) o submodule. Consigliato il `bin`; si decide nell'epica di trasferimento.
- Open question: pipeline portabile — i percorsi oggi sono scritti nel codice (`packages/scripts/src/shared/paths.ts:23` → `packages/tokens/src`, `packages/scripts/src/core/generate.ts:30` → `packages/ui/src/domains`); l'elenco completo viene dallo spike 2.44 (criterio 4b).
- Open question: distribuzione — i pacchetti oggi sono `private@0.0.0` con dipendenze `catalog:`. Serve una build come libreria (JS + tipi, react e base-ui come dipendenze del progetto ospite) e la pubblicazione, per esempio su GitHub Packages.
- Open question: CSS — strada (b), CSS già compilato più il tema dei token nel pacchetto, così il progetto ospite non adotta Tailwind v4. Da verificare: reset/preflight, conflitti di classi (prefisso), layer CSS, temi via data-attribute. È la parte più rischiosa e non dipende da pds: candidata a uno spike in testa all'epica del pacchetto, anche in parallelo al 2.44.
- Open question: contratti — un componente di libreria che non è un blocco dell'editor deve avere un contratto? Risponde lo spike 2.44 (criterio 4a).
- Decision: 2026-12-06 — dallo spike 2.44 (report approvato nei verdetti): il componente di libreria ha un **contratto di componente** (assi, field, slot; semver del pacchetto, senza fingerprint) separato dal contratto dell'editor, che lo richiama. Risponde alla open question sui contratti qui sopra.
- Decision: 2026-12-06 — i punti da rendere configurabili sono i sette gruppi della sezione «Risposte» (b) del report dello spike 2.44; rispondono alla open question sulla pipeline portabile qui sopra.
- Decision: 2026-12-06 — riconciliazione tra i sette gruppi dello spike 2.44 e le chiavi della review delle skill pds. (1) Percorsi di scrittura: `tokens_dir`, `ui_components_dir`, più una chiave per le radici che il server scansiona (`packages/`, `apps/`) e per il prefisso del comando di rigenerazione. (4) Pacchetto dei contratti: `contracts_dir`, `contracts_package`; i nomi dei file dentro `contracts_dir` restano convenzione del nucleo. (5) Server `pds`: una chiave per la root su cui scrive (P9). (7) Skill: tutte le chiavi, e lo stack fisso (react, base-ui, tailwind-v4, fontsource) diventa un presupposto dichiarato nel `pre_install_message`. Più `tokens_package`, `ui_package`, `storybook_command`, `a11y_baseline` (facoltativa) dalla review. Restano requisiti della pipeline e non chiavi del modulo: (2) gli import nei file generati, convenzione del generatore; (3) i registri di default, punti iniettabili nel codice; (6) i gate del consumatore (ruoli, font, coppie di contrasto, glob di `stories-axe`), che prendono i valori da un file del consumatore.
- Decision: 2026-12-06 — skill e server `pds` leggono la configurazione dalla stessa fonte; fonte decisa il 2026-12-06 (sostituisce la proposta `_bmad/config.toml` `[modules.pds]`, che non starebbe dentro `pds/` nella verifica di isolamento): il campo `pds` del `package.json` della root del progetto, committato e validato con zod; il `.env` resta per i valori di macchina (endpoint di Penpot); gli strumenti `extract_theme` e `generate_component` leggono `tokens_dir` e `ui_components_dir` direttamente. I file interni del nucleo (`rendering.ts`, `naming.ts`) si espongono tramite gli strumenti MCP e non per percorso.
- Open question: nomi delle chiavi nuove (radici di scansione, root del server) e dove il file del consumatore per i gate è dichiarato.
- Decision: 2026-12-06 — le copie `.agents/skills` e `.claude/skills` di `pds-design`, `pds-code`, `pds-setup` e `bmad-git-flow` sono state riallineate a `skills/` (PR #152, #153, #154, con i quattro bug D1, C4, G2, G3 della review).
- Decision: 2026-12-06 — i requisiti sono derivati dal report dello spike 2.44 e dalla review delle skill pds; R1–R16 coprono i sette gruppi (b), la risposta (a) e i verdetti *libreria* (P2, P18, P27, P32, P33, P41, P42). Le osservazioni *bug pds* restano nelle entry 2.45–2.54 di page-builder: l'epica 1 dipende da 2.46 e 2.54.
- Decision: 2026-12-07 — la pipeline adotta un'architettura ports & adapters leggera (R17), nell'epica 1, tra lo spostamento in `pds/` (1.9) e la verifica di isolamento (1.10): lo spostamento resta da solo e la verifica si fa sulla struttura finale. Esclusi Clean Architecture a strati, DDD, container di dependency injection e la divisione in più pacchetti.
- Decision: 2026-12-07 — ordine di lavoro dopo l'epica 2: epica 4 (pacchetto), poi 5 (prova con bmad-ui), prima delle story 7.1–7.5 di page-builder, che non vi dipendono (la 7.1 si anticipa se si toccano i form). Lo spike sul CSS in testa all'epica 4 si può fare subito.
- Decision: 2026-12-08 — chiusa l'epica 1, il codice della pipeline, i token, i domini e Storybook stanno in `pds/`: le entry di page-builder che lo toccano passano qui. 2.43 e 2.47–2.53 vanno nell'epica nuova 8 «La pipeline regge un catalogo nuovo» (diventano 8.1–8.8, stesse issue GitHub), dopo l'epica 1; 2.41 (Carousel) e 2.32 (libreria accessibile) vanno nell'epica 6 (6.1, 6.2), perché sono il catalogo di page-builder. Nascono R18 e R19 per coprirle.
- Decision: 2026-12-08 — bmad-ui non installa il pacchetto pubblicato: usa pds come strumento e costruisce un catalogo suo dal proprio wireframe, in un suo file Penpot. È la prova che pds funziona su un progetto che non è page-builder. Cambiano Outcome, R13, R15 e due righe di Done when; R12 (pacchetto) resta, provato da un progetto ospite qualsiasi.
- Decision: 2026-12-08 — la prova con bmad-ui viene prima del pacchetto: ordine 1 → 8 → 2 → 3 → 5 → 4 → 6 → 7. L'epica 5 aspetta la 8 (la pipeline corretta per un catalogo nuovo), la 2 (bmad-ui non ha contratti dell'editor, gli serve il contratto di componente) e la 3 (il modulo pds installabile con `bmad setup`; bmad-ui è il progetto vuoto di R10). Sostituisce la Decision del 2026-12-07 sull'ordine 4 poi 5.
- Assumption: bmad-ui adotta lo stack presupposto dal modulo (react, base-ui, Tailwind v4, fontsource, C4), perché genera i suoi componenti con pds; il «senza Tailwind v4» resta un requisito del pacchetto pubblicato (R12), non di bmad-ui.
- Open question: come arriva il codice di `pds/` (pipeline e server) in bmad-ui prima del pacchetto pubblicato: dipendenza git, `link:` a un clone locale o il `bin` previsto per il trasferimento. Si decide nella prima story dell'epica 5.
- Open question: BMad non è installato nel repo bmad-ui; l'installazione è un passo con una persona nella prima story dell'epica 5.
