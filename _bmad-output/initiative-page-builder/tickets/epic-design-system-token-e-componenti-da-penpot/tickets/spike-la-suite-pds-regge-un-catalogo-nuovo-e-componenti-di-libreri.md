---
id: 44
type: spike
title: "La suite pds regge un catalogo nuovo e componenti di libreria?"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2, R3]
after: []
assignee: ""
hitl: true
risk: medium
tracker_status: done
---

# La suite pds regge un catalogo nuovo e componenti di libreria?

## Description

La suite pds (`pds-design` + `pds-code`) è stata provata solo su un repo che ha già contratti, storico delle versioni e componenti. Non sappiamo se regge un catalogo che parte da zero, né se il codice che produce è all'altezza di una libreria importabile da altri progetti, né se i contratti dell'editor hanno senso per componenti che non sono blocchi. Lo spike esegue l'intero flusso su un ambiente ripulito, con tre componenti dei wireframe di bmad-ui, e rivede la suite con il fuoco sulla parte "verso il codice".

Aspettano la risposta: la 2.32 (la libreria nei domini, che il Lavoro 2 potrebbe spostare), la 2.38 (i difetti di pds trovati qui entrano nel suo scope o diventano entry dell'epica) e la divisione in epiche di `initiative-design-system`, che parte dal report.

Parti fatte da una persona: le conferme in Penpot (TB, DC, CD), le risposte alle domande del nucleo, il giudizio visivo in Storybook e l'approvazione del report.

## Approach

1. **Pulizia del worktree** `~/page-builder-pds-test`, branch `test/pds-clean-slate` (da `develop` @ 9225165), mai fuso in `develop`:
   - contratti: tolti tutti i componenti (13) e le sezioni (accordion, carousel); registri dei componenti e delle sezioni vuoti;
   - storico versioni azzerato: versione dello schema a 1, fingerprint vuoto;
   - `packages/ui`: tolti i 9 componenti dei domini, indice dei domini vuoto, test adattati; l'editor (`packages/ui/src/editor`) non si tocca, perché lo usa `apps/web`;
   - `packages/tokens`: tolto il tema `brand-ocean`; il tema base lo riscrive il flusso;
   - i test di `packages/scripts` e `packages/contracts` che usano contratti reali (badge, multiselect…), e verify, build_order, group_variants e il server pds che usano i registri come default, si riscrivono con contratti di prova.
2. **Penpot**: un file nuovo e pulito, dedicato allo spike. Il file "Bmad ui" (pagina 01 Blocchi) resta com'è e serve solo come riferimento visivo.
3. **Seme del tema**: un seme CSS scritto a mano dalla palette `wf/*` di 01 Blocchi, con i colori mappati sui ruoli semantici; TB lo porta nel file nuovo.
4. **Flusso**: TB → DC → CD → VC → GC → AC → GA su StatusPill, TicketCard e LinkedCard. Per ogni voce si annotano attriti, workaround e problemi del plugin Penpot MCP.
5. **Revisione**: per ognuno dei punti in Acceptance Criteria 3, un verdetto classificato.
6. **Report** accanto a questo file (`spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md`), approvato dall'utente.

Durata massima: 3 sessioni. Basta così quando i criteri sotto sono veri; un punto che richiede più tempo diventa un'entry o una domanda aperta dell'iniziativa, non un'estensione dello spike.

## Acceptance Criteria

1. **La pulizia regge da sola**
   Registri vuoti, versione dello schema a 1, test riscritti con contratti di prova; `pnpm check-types`, `pnpm test` e `pnpm build` verdi prima di TB. Il report dice quanti test e quanti punti del codice erano legati ai contratti reali.
   Verify: sezione "Pulizia" del report, con l'esito dei tre comandi e il commit del worktree.
2. **Il flusso completo gira sui tre componenti**
   StatusPill, TicketCard e LinkedCard passano per TB → DC → CD → VC → GC → AC → GA; GA è verde e le story sono visibili in Storybook. Ogni voce ha le sue note di attrito.
   Verify: sezione "Flusso" del report, una riga per voce e componente, e l'esito di GA.
3. **Ogni punto osservato ha un verdetto classificato**
   Punti: file `@generated`, domande del nucleo, `build_order`, story in Storybook, gate, qualità del codice generato come libreria, senso dei contratti per componenti che non sono blocchi dell'editor. Ogni osservazione è *bug pds* (→ entry nell'epica 2, prima della 2.38), *cambiamento per la libreria* (→ `initiative-design-system`) o *si accetta*, con il motivo.
   Verify: tabella "Osservazioni" del report; ogni *bug pds* ha la sua entry nell'epica.
4. **Le due domande che decidono la forma del Lavoro 2 hanno una risposta**
   (a) Un componente di libreria deve avere un contratto dell'editor, o serve un tipo "componente senza editor"? (b) L'elenco completo dei punti da rendere configurabili per usare la pipeline in un altro repo (percorsi, registri di default, server pds).
   Verify: sezione "Risposte" del report, ognuna con una `Decision:` datata in Notes di questo file.
5. **L'utente ha approvato il report**
   Verify: `Decision:` datata in Notes con l'approvazione; il report è su `develop`, il branch del worktree no.

## Boundaries

- Fuori: la strada CSS (b) — CSS compilato con il tema nel pacchetto, reset, prefisso, layer, temi via data-attribute — e la pubblicazione del pacchetto: appartengono a `initiative-design-system`.
- Fuori: correggere pds durante lo spike. Un workaround nel worktree è ammesso se annotato; la correzione è un'entry.
- Must not change: `develop` e il file Penpot "Bmad ui".

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md, section Requirements
- companion — _bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md (riceve le osservazioni *cambiamento per la libreria*)
- design — file Penpot "Bmad ui", pagina 01 Blocchi (32 componenti wireframe, palette `wf/*`)
- design — https://github.com/AlessandroPaciello/bmad-ui, decisioni UX in un clone locale non su git (vedi Notes)

## Notes

- Decision: 2026-12-06 — lo spike sta nell'epica 2 perché verifica pds; 2.32 e 2.38 lo aspettano.
- Decision: 2026-12-06 — file Penpot nuovo e pulito per lo spike; "Bmad ui" resta intatto e fa solo da riferimento. Motivo: i 32 componenti wireframe e i colori `wf/*` sporcherebbero la library che pds legge, ed eliminarli è distruttivo.
- Decision: 2026-12-06 — il seme del tema per TB è CSS scritto a mano dalla palette `wf/*`. TB va da CSS a Penpot; una pagina "Colori" in Penpot sarebbe il punto di partenza di ET, non di TB.
- Percorsi utili: worktree `~/page-builder-pds-test`; decisioni UX di bmad-ui in `/home/vscode/bmad-ui/docs/ux/ux-bmad-ui-2026-12-06/EXPERIENCE.md` (+ `.memlog.md`); percorsi fissi noti in `packages/scripts/src/shared/paths.ts:23` e `packages/scripts/src/core/generate.ts:30`.
- Rischi del plugin Penpot MCP: la connessione può riavviarsi e perdere lo storage; se la pagina visibile cambia, l'impaginazione flex delle altre pagine non si calcola. Tenere la scheda Penpot visibile e sulla pagina di lavoro.
- Risk medium: il report decide la forma di un'iniziativa intera. Controllo oltre i criteri: prima dell'approvazione, rileggere la tabella "Osservazioni" contro i plan di 2.29 e 2.30 per non riaprire scelte già prese.
- Decision: 2026-12-06 — perimetro a 5 componenti: TicketCard annida Badge e LinkedCard annida Button, quindi Badge e Button diventano componenti con il loro contratto (P13 del report).
- Decision: 2026-12-06 — verdetti della fase 3 approvati da Alessandro: 23 *bug pds* nelle entry 2.45–2.54 e nelle esistenti 2.42 e 2.43 (P28 in parte accettato), 7 *libreria* verso `initiative-design-system`, 12 *si accetta* con motivo, su P1–P42; tabella «Osservazioni» del report.
- Decision: 2026-12-06 — risposta (a), approvata da Alessandro: un componente di libreria ha un **contratto di componente** (assi, field, slot; versionato con la semver del pacchetto, senza fingerprint), separato dal **contratto dell'editor** (structure/content, `SCHEMA_VERSION` + fingerprint, sezioni), che lo richiama e esiste solo per ciò che Puck espone. Scartato il flag `editor: false` sul contratto di oggi. Dettaglio nella sezione «Risposte» del report.
- Decision: 2026-12-06 — risposta (b), approvata da Alessandro: i punti da rendere configurabili sono i sette gruppi della sezione «Risposte» del report (percorsi di scrittura, import nei file generati, registri di default, pacchetto dei contratti, server `pds`, gate legati al consumatore, skill).
- Decision: 2026-12-06 — Alessandro approva il report dello spike (`spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md`, commit `d57db1d` su `develop`). Il branch del worktree `test/pds-clean-slate` resta fuori da `develop`.
