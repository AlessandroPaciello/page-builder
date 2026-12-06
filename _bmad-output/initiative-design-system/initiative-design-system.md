---
type: initiative
title: "Design system come libreria importabile"
sources:
  - _bmad-output/initiative-design-system/skill-review-pds-2026-12-06/skill-review-pds-2026-12-06.md
companions: []
risk: medium
---

# Design system come libreria importabile

## Description

Il design system oggi vive dentro page-builder: la pipeline pds (`packages/scripts`), i token (`packages/tokens`), i componenti (`packages/ui/src/domains`) e Storybook sono pacchetti privati del monorepo, con i percorsi scritti nel codice. Questa iniziativa li porta in due tempi: prima in un progetto separato e isolato dentro questo repo (cartella `pds/`, con un workspace pnpm tutto suo), che pubblica un pacchetto di componenti; poi, a progetto assestato, in un repo dedicato. page-builder e bmad-ui diventano progetti che usano il pacchetto, e bmad-ui è il primo. Con la pipeline si spostano anche le skill `pds-design` e `pds-code`, e il modulo pds passa dal formato v6 (`pds-setup`, `module.yaml`) al formato v7 (`bmod.toml`, installabile con `bmad setup pds`); il loro testo oggi dà per scritti percorsi e pacchetti di page-builder, che diventano chiavi di configurazione del modulo. I requisiti si scrivono dal report dello spike 2.44 dell'iniziativa page-builder e dalle note qui sotto.

## Outcome

Un progetto ospite (bmad-ui per primo) installa il pacchetto pubblicato e mostra i componenti con il loro tema, senza adottare la pipeline pds né Tailwind v4.

## Done when

- Il progetto `pds/` esegue la pipeline pds (tema e almeno un componente rigenerati) con la CI verde, senza percorsi di page-builder nel codice. Una verifica nella CI lo prova: copiato in una cartella vuota fuori dal repo, installa, compila e passa i test senza vedere altro.
- Il pacchetto è pubblicato (JS, tipi, CSS compilato e tema), con react e base-ui forniti dal progetto ospite.
- bmad-ui installa il pacchetto pubblicato e rende i componenti con il tema, senza Tailwind v4 nel proprio build.
- page-builder usa il pacchetto al posto dei suoi domini e token locali, con l'editor che continua a funzionare.
- Il design system vive in un repo dedicato, con la storia git del progetto `pds/`, il contesto BMad e il devcontainer installati, le issue aperte trasferite e la CI verde; page-builder e bmad-ui lo usano come pacchetto pubblicato.
- Le skill `pds-design` e `pds-code` nel progetto del design system non contengono percorsi né nomi di pacchetto di page-builder: radici e pacchetti vengono dalle chiavi di configurazione del modulo (`contracts_dir`, `contracts_package`, `tokens_dir`, `tokens_package`, `ui_components_dir`, `ui_package`, `storybook_command`, `a11y_baseline` facoltativa, più le radici di scansione e la root del server `pds`, nomi da definire), con default uguali al layout attuale; skill e server `pds` leggono i valori dalla stessa fonte.
- Il modulo pds è nel formato `bmod.toml` (record del modulo, `bmod.toml` per skill, `help/help.md`, `retired.toml` con `pds-setup`) e si installa con `bmad setup pds`; `pds-setup` non esiste più.

## Boundaries

- Fuori: l'editor del page builder (`packages/ui/src/editor`), i blocchi Puck e le composizioni dell'editor: restano in page-builder.
- Fuori: il lavoro dentro bmad-ui oltre all'adozione del pacchetto (le sue schermate e i suoi flussi).
- Fuori: `bmad-git-flow` e il suo plugin `gitflow`: restano skill di progetto di page-builder.
- Fuori: `_bmad/`, `docs/` e il devcontainer: restano alla root del repo e servono a entrambi i progetti finché il design system non si trasferisce.
- Touch point: `skills/pds/*` e il plugin `pds` in `skills/.claude-plugin/marketplace.json` di page-builder: restano dove sono durante la prima fase, passano al repo dedicato nell'epica di trasferimento. Non confondere la cartella `pds/` (il progetto) con `skills/pds/` (il modulo).
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/scripts`, `packages/contracts` di page-builder — `packages/contracts` (`@app/contracts`) resta però al progetto consumatore: il design system lo raggiunge solo da `contracts_dir` e `contracts_package`. Oggi dell'epica `epic-design-system-token-e-componenti-da-penpot`; il passaggio di proprietà si decide quando questa iniziativa è divisa in epiche.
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
- Assumption: bozza delle epiche, in ordine — (1) il design system come progetto separato in questo repo (isolamento, pipeline portabile, contratto di componente); (2) modulo pds (skill, `bmod.toml`, chiavi); (3) pacchetto pubblicabile, con uno spike sulla strada CSS (b) in testa; (4) bmad-ui adotta il pacchetto; (5) page-builder passa al pacchetto; (6) trasferimento in un repo dedicato (storia git con `git filter-repo` o subtree, `bmad setup`, devcontainer, trasferimento delle issue, CI). L'epica 1 dipende dal 2.46 e dal 2.54. Si conferma al momento della divisione.
- Open question: server `pds` — come lo usano i progetti ospite dopo il trasferimento: `bin` del pacchetto (stessa semver dei componenti, root e chiavi da configurazione) o submodule. Consigliato il `bin`; si decide nell'epica di trasferimento.
- Open question: pipeline portabile — i percorsi oggi sono scritti nel codice (`packages/scripts/src/shared/paths.ts:23` → `packages/tokens/src`, `packages/scripts/src/core/generate.ts:30` → `packages/ui/src/domains`); l'elenco completo viene dallo spike 2.44 (criterio 4b).
- Open question: distribuzione — i pacchetti oggi sono `private@0.0.0` con dipendenze `catalog:`. Serve una build come libreria (JS + tipi, react e base-ui come dipendenze del progetto ospite) e la pubblicazione, per esempio su GitHub Packages.
- Open question: CSS — strada (b), CSS già compilato più il tema dei token nel pacchetto, così il progetto ospite non adotta Tailwind v4. Da verificare: reset/preflight, conflitti di classi (prefisso), layer CSS, temi via data-attribute. È la parte più rischiosa e non dipende da pds: candidata a uno spike in testa all'epica del pacchetto, anche in parallelo al 2.44.
- Open question: contratti — un componente di libreria che non è un blocco dell'editor deve avere un contratto? Risponde lo spike 2.44 (criterio 4a).
- Decision: 2026-12-06 — dallo spike 2.44 (report approvato nei verdetti): il componente di libreria ha un **contratto di componente** (assi, field, slot; semver del pacchetto, senza fingerprint) separato dal contratto dell'editor, che lo richiama. Risponde alla open question sui contratti qui sopra.
- Decision: 2026-12-06 — i punti da rendere configurabili sono i sette gruppi della sezione «Risposte» (b) del report dello spike 2.44; rispondono alla open question sulla pipeline portabile qui sopra.
- Decision: 2026-12-06 — riconciliazione tra i sette gruppi dello spike 2.44 e le chiavi della review delle skill pds. (1) Percorsi di scrittura: `tokens_dir`, `ui_components_dir`, più una chiave per le radici che il server scansiona (`packages/`, `apps/`) e per il prefisso del comando di rigenerazione. (4) Pacchetto dei contratti: `contracts_dir`, `contracts_package`; i nomi dei file dentro `contracts_dir` restano convenzione del nucleo. (5) Server `pds`: una chiave per la root su cui scrive (P9). (7) Skill: tutte le chiavi, e lo stack fisso (react, base-ui, tailwind-v4, fontsource) diventa un presupposto dichiarato nel `pre_install_message`. Più `tokens_package`, `ui_package`, `storybook_command`, `a11y_baseline` (facoltativa) dalla review. Restano requisiti della pipeline e non chiavi del modulo: (2) gli import nei file generati, convenzione del generatore; (3) i registri di default, punti iniettabili nel codice; (6) i gate del consumatore (ruoli, font, coppie di contrasto, glob di `stories-axe`), che prendono i valori da un file del consumatore.
- Decision: 2026-12-06 — skill e server `pds` leggono la configurazione dalla stessa fonte, proposta `_bmad/config.toml` `[modules.pds]`; gli strumenti `extract_theme` e `generate_component` leggono `tokens_dir` e `ui_components_dir` direttamente. I file interni del nucleo (`rendering.ts`, `naming.ts`) si espongono tramite gli strumenti MCP e non per percorso.
- Open question: nomi delle chiavi nuove (radici di scansione, root del server) e dove il file del consumatore per i gate è dichiarato.
- Decision: 2026-12-06 — le copie `.agents/skills` e `.claude/skills` di `pds-design`, `pds-code`, `pds-setup` e `bmad-git-flow` sono state riallineate a `skills/` (PR #152, #153, #154, con i quattro bug D1, C4, G2, G3 della review).
- Requisiti in arrivo dallo spike 2.44 (verdetto *libreria*): P2 `classifyField` senza seam; P18 il gate prende ruoli, font e coppie minime dal consumatore; P27 convenzione per le icone (pacchetto come Lucide, dove si sceglie il nome); P32 un contratto si riferisce all'asse di un altro; P33 field obbligatori per un valore d'asse (unione discriminata); P41 palette `status-*` e card fluide da riportare in bmad-ui (epica di adozione); P42 niente `SCHEMA_VERSION`/fingerprint per componenti che non sono blocchi.
