---
id: 2
type: bug
title: "Tema da un seme nuovo: pesi dei font inesistenti e opacità"
parent: epic-la-pipeline-regge-un-catalogo-nuovo
covers: []
after: ["1.10"]
refined: false
hitl: false
risk: low
severity: P2
tracker_id: "140"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/140"
tracker_status: backlog
---

# Tema da un seme nuovo: pesi dei font inesistenti e opacità

## Description

Chi porta in Penpot un tema da un seme CSS nuovo e poi lo estrae ottiene un `fonts.css` che non compila quando una famiglia non ha tutti i pesi del tema (P17), e perde le opacità del seme nel passaggio verso Penpot (P19). Il tema dovrebbe compilare con i soli pesi che la famiglia ha, dicendo quali ha saltato, e un `--opacity-*` del seme dovrebbe tornare uguale nel CSS estratto. Con il tema di page-builder (solo Inter, che ha tutti i pesi; opacità creata a mano in Penpot) i due difetti non si vedono.

## Reproduction

Dallo spike 2.44, sul seme `spike-2.44/seed-bmad-ui.css` (commit `d4b8277` del worktree `test/pds-clean-slate`), famiglie Inter Tight e Roboto Mono.

**P17 — pesi inesistenti**
1. Seme con una famiglia che non ha tutti i pesi (Roboto Mono non ha 800 e 900) e con i `--font-weight-*` di default di Tailwind (da `thin` 100 a `black` 900).
2. `tokens_from_css`, poi i token in Penpot, poi `extract_theme {fontsource}`, poi installare i pacchetti che restituisce.
3. Atteso: `fonts.css` importa per Roboto Mono solo i pesi che il pacchetto ha, e il CSS compila.
4. Effettivo: `fonts.css` contiene `@import "@fontsource/roboto-mono/800.css";` (e 900), che non esiste; il CSS non compila e 7 test sono rossi. Workaround dello spike: tolti in Penpot `font-weight.extrabold` e `font-weight.black`.

**P19 — opacità**
1. Seme con `--opacity-disabled: 0.5;`.
2. `tokens_from_css`.
3. Atteso: un token `opacity.disabled` di valore `0.5`, che `extract_theme` riscrive come `--opacity-disabled: 0.5;`.
4. Effettivo: nessun token; l'avviso dice «nessun tipo di token Penpot/namespace del generatore». `extract_theme` invece scrive le opacità che trova in Penpot: nello spike `opacity.disabled` è stato creato a mano.

## Cause Hypothesis

- P17: `extract_theme` mette in `fonts.css` il prodotto di ogni famiglia non di sistema per ogni peso dei token `font-weight.*`, senza sapere quali pesi ha il pacchetto `@fontsource/*` della famiglia.
- P19: la classificazione delle variabili in `tokens_from_css` non conosce il namespace `--opacity-*`, mentre il generatore del tema e il registro delle proprietà conoscono il tipo `opacity`: i due lati del giro non sono simmetrici.

## Acceptance Criteria

1. **`fonts.css` importa solo i pesi che la famiglia ha** (R18)
   **Given** un catalogo di token con una famiglia il cui pacchetto `@fontsource/*` non ha alcuni pesi dei token `font-weight.*`
   **When** si esegue `extract_theme`
   **Then** `fonts.css` importa per quella famiglia solo i pesi che il pacchetto ha, le altre famiglie restano come prima, e il risultato elenca in un avviso famiglia e pesi saltati
   **And** il CSS del tema compila
2. **Se i pesi della famiglia non si conoscono, non si indovinano** (R18)
   **Given** una famiglia di cui `extract_theme` non può sapere i pesi
   **When** si esegue `extract_theme`
   **Then** l'esito segue la Decision su questo caso (vedi Notes), e in nessun caso `fonts.css` importa un file che non esiste senza un avviso che lo dica
3. **Un'opacità del seme fa il giro seme → Penpot → CSS** (R18)
   **Given** un seme con una variabile `--opacity-<nome>` con un valore numerico tra 0 e 1
   **When** si esegue `tokens_from_css` e il catalogo che produce passa a `extract_theme`
   **Then** `tokens_from_css` produce il token `opacity.<nome>` con quel valore, senza avviso, e `theme.css` contiene `--opacity-<nome>` con lo stesso valore
4. **Un'opacità non traducibile è un avviso** (R18)
   **Given** un seme con una variabile `--opacity-<nome>` il cui valore non è un numero tra 0 e 1
   **When** si esegue `tokens_from_css`
   **Then** non nasce nessun token e un avviso nomina la variabile e il valore
5. **I test coprono i casi trovati e corretti**
   **Given** la suite di `pds/`
   **When** gira
   **Then** un test che fallisce sul difetto e passa con la correzione copre ciascuno di 1, 2, 3 e 4, il giro del 3 si prova con i sostituti in memoria di Penpot e disco (R17), e la CI di `pds/` (compresa la verifica di isolamento) e quella di page-builder sono verdi con `fonts.css` e `theme.css` di page-builder invariati
6. **Oppure: non serve nessuna modifica, con la prova**
   **Given** la riproduzione
   **When** si esegue sul codice attuale
   **Then** il comportamento atteso vale già, o la segnalazione era sbagliata, con la prova registrata nelle Notes — questo sostituisce 1–5

## Boundaries

- Il tema di page-builder non cambia: stessi file generati con lo stesso hash.
- Fuori: la scelta di quali pesi mettere nel tema (resta di chi scrive il seme o il file Penpot), i font non `fontsource` (l'opzione `fonts` resta un rifiuto esplicito per altri valori).
- Fuori: i gate del tema legati al consumatore (chiusi nell'epica 1, 1.8).

## References

- parent — _bmad-output/initiative-design-system/tickets/epic-la-pipeline-regge-un-catalogo-nuovo/epic-la-pipeline-regge-un-catalogo-nuovo.md
- spike — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md, sezione Flusso (riga ET) e osservazioni P17, P19
- companion — _bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md

## Notes

- Open question: quando `extract_theme` gira, il pacchetto `@fontsource/*` di una famiglia nuova può non essere ancora installato (è lo strumento a dire quali pacchetti installare). Proposta: in quel caso `fonts.css` non importa niente per quella famiglia e un avviso dice di installare il pacchetto e rifare `extract_theme`. Da confermare prima del build.
- Lo spike nota anche che «aggiungi i mancanti» di TB rimetterebbe `font-weight.extrabold` e `font-weight.black` dal default di Tailwind: con il criterio 1 non rompono più il CSS, quindi non serve una correzione a parte.
