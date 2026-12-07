---
id: 54
type: bug
title: "Regole delle skill pds emerse dal catalogo nuovo"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: []
refined: true
hitl: false
risk: low
severity: P3
tracker_id: "147"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/147"
tracker_status: backlog
---

# Regole delle skill pds emerse dal catalogo nuovo

## Description

Solo testo di `pds-design` e `pds-code`. Lo spike 2.44 ha trovato regole che le skill non dicono o dicono in modo contraddittorio:
- `contract-rules.md` dice «+1» e «si riscrive» per la stessa versione mai rilasciata (P16);
- DC non avvisa su un file Penpot con componenti omonimi (P8);
- il flusso non dice che ET va fatto prima di GC (P20);
- la domanda `part` non dice che `ignora` su un contenitore perde il layout dei figli (P31);
- il giudizio in Storybook non dice di riavviare Storybook avviato prima di GC (P34);
- i limiti del plugin trovati nello spike mancano nei «Limiti da ricordare» (P12, P37).

## Reproduction

Spike 2.44, 2026-12-06, catalogo vuoto. I passi sono nel report, sezioni Flusso e Osservazioni:
- P16: con `SCHEMA_VERSION = 1` mai rilasciata, il passo 3 di «Scrivere» dice di alzarla, il passo 4 di riscriverne la voce. Lo spike l'ha alzata a 2.
- P8: una pagina dentro un file con 31 componenti wireframe dà «Più componenti rispondono a …» e nessuna regola lo anticipa.
- P20: GC senza ET genera classi su un tema diverso.
- P31: con `ignora` su `head`, `meta` e `states` le righe hanno perso il layout dei figli.
- P34: Storybook avviato prima di GC non compila il CSS dei componenti nuovi.
- P12 e P37: comportamenti del plugin, con i workaround usati nello spike.

## Cause Hypothesis

Le reference sono state scritte su un catalogo già popolato, nel repo di page-builder. Il catalogo vuoto e un file Penpot nuovo mostrano casi che quel testo non prevede.

## Acceptance Criteria

1. **Una sola regola per la versione mai rilasciata** (R2)
   **Given** `pds-design/references/contract-rules.md`, sezione «Scrivere»
   **When** la si segue con una `SCHEMA_VERSION` il cui commit non è in `main`
   **Then** i passi 3 e 4 dicono la stessa cosa: la versione non si alza e la sua voce del fingerprint si riscrive, con il controllo `git branch -r --contains` o la domanda all'utente
   **And** con una versione rilasciata vale ancora «+1» e una voce nuova
   **And** il testo non nomina lo stato di un branch né un numero di versione del repo

2. **DC avvisa su un file con componenti omonimi** (R2)
   **Given** `pds-design/references/draw-component.md`, «Prima di disegnare»
   **When** si legge
   **Then** prima di disegnare DC controlla che il file Penpot non abbia già componenti con il nome da disegnare, e se li ha si ferma
   **And** propone un **file** nuovo o duplicato, non una pagina, e dice perché: pds legge la library dell'intero file

3. **ET prima di GC** (R2)
   **Given** `pds-code/SKILL.md` (le strade) e `pds-code/references/generate.md`
   **When** si legge la strada verso GC
   **Then** dice che, se il tema in Penpot è cambiato dall'ultimo ET o non è mai stato estratto, ET va fatto prima di GC, altrimenti le classi nascono su un altro tema

4. **`ignora` su un contenitore** (R2)
   **Given** la domanda `part` in `pds-code/references/answers.md`, `verify.md` e `pds-design/references/status-check.md`
   **When** il layer senza chiave ha figli con layout (una riga, una colonna)
   **Then** il testo dice che `ignora` fonde il layer nel genitore e **perde il layout dei figli**, oltre alle classi, e che per un contenitore la scelta di default è la chiave

5. **Riavviare Storybook dopo GC** (R2)
   **Given** il passo «Giudizio in Storybook» di `pds-code/references/generate.md`
   **When** Storybook era già avviato prima di GC
   **Then** il testo dice di riavviarlo prima del giudizio, perché non compila il CSS dei componenti nuovi

6. **Limiti del plugin con il loro workaround** (R2)
   **Given** la tabella «Limiti da ricordare» di `pds-design/references/kit-wrappers.md`
   **When** si legge
   **Then** ha una riga per ciascuno di questi limiti, con il workaround dello spike:
   - `applyToken` su `columnGap` lascia il gap a 0, e riapplicare toglie il legame: imposta `flex.columnGap`, poi lega il token;
   - le misure lette subito dopo la creazione sono pre-flex: rileggile in una chiamata successiva;
   - `insertChild(indice)` nei flex ha indici invertiti: riposiziona con `setParentIndex` e rileggi;
   - `isComponentInstance()` è vero anche per le board dentro un principale: riconosci un'istanza dal componente d'origine;
   - `export_shape` della pagina va in timeout: esporta cella per cella;
   - `library.connected` è inaffidabile: non usarlo.
   **And** la riga già presente su `applyToken` asincrono non si duplica

7. **Le copie installate coincidono con la fonte**
   **Given** `skills/pds/pds-design` e `skills/pds/pds-code`
   **When** si confrontano con le copie in `.agents/skills/` e `.claude/skills/`
   **Then** non ci sono differenze

8. **Oppure: il testo dice già la regola, con la prova**
   **Given** un punto da 1 a 6
   **When** il testo attuale lo copre già
   **Then** nelle Notes del plan si cita file e riga invece di cambiarlo. Questo vale per il solo punto coperto.

## Boundaries

- Solo testo delle skill: nessun cambio a `packages/scripts`, ai contratti o agli strumenti MCP.
- Must not change: le regole già scritte che questi punti non toccano. In particolare `kit-wrappers.md` «Il raggruppamento è una chiamata» e il passo 6 di `draw-component.md`, cambiati dalla 2.45 (PR #159).

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- report — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md, sezioni Flusso (DC, CD, ET, VC, MS→AC) e Osservazioni (P4, P8, P12, P16, P20, P31, P34, P37)

## Notes

- Decision: 2026-12-07 — P4 (stato fisso del repo in `contract-rules.md`) è già corretto dalla #153 («togli la SCHEMA_VERSION datata…»). Oggi `skills/pds` non contiene «questo branch». Resta come controllo nel criterio 1, non come modifica.
- Decision: 2026-12-07 — si costruisce da `develop` in un branch separato mentre la #159 (2.45) è aperta. La #159 tocca `draw-component.md`, `kit-wrappers.md` e `contract-from-design.md`, quindi possono esserci conflitti piccoli sulla seconda PR mergiata.
- La fonte delle skill è `skills/pds/`; `.agents/skills/` e `.claude/skills/` sono le copie installate.
- Rischio `low`: solo testo, e un errore costa una regola sbagliata che si corregge con un'altra modifica di testo.
