---
id: 42
type: bug
title: "DC raggruppa celle che non sono componenti e `group_variants` non le trova"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: []
assignee: ""
refined: true
hitl: true
risk: low
severity: P2
tracker_id: "131"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/131"
tracker_status: in-progress
---

# DC raggruppa celle che non sono componenti e `group_variants` non le trova

## Description

Chi segue la voce DC di `pds-design` costruisce le celle da zero come board con il nome `Component / Axis=Value`, poi chiama `group_variants`. Lo strumento risponde che il componente non esiste, perché cerca le celle solo fra i componenti della library e le board non lo sono. La reference di DC deve far rendere componente ogni cella appena costruita, così il raggruppamento riesce al primo tentativo. La prova dal vivo richiede una persona: apre Penpot, duplica il file e conferma prima del raggruppamento.

## Reproduction

Sessione del 2026-11-03, ShopCard ridisegnata dalla strada dal design (story 2.40), file Penpot `tailwind`.

1. Con DC, costruire due board da zero, una per chiamata `execute_code`: `ShopCard / size=default` e `ShopCard / size=sm`, con token legati e verifica separata, come dice il passo 3 del Disegno.
2. Chiamare `group_variants { "component": "ShopCard" }`.
3. Risultato: `group_variants: nessun componente «ShopCard» in Penpot — nessun container (o componente principale) ha il plugin data pagebuilder/contract, e nessuno si chiama così o ha celle «ShopCard / Axis=Value»`. Le due board però esistono, con quel nome.
4. Rendere componente ciascuna board con `penpot.library.local.createComponent([board])`; il nome dell'istanza principale resta `ShopCard / size=…`.
5. Richiamare `group_variants { "component": "ShopCard" }`: risponde `raggruppato`, con il container `ShopCard` e le due celle `size`.

Atteso: seguendo la reference di DC, le celle sono già componenti quando si arriva al raggruppamento, e il passo 2 riesce.

## Cause Hypothesis

La regola manca nella reference di DC di `pds-design` (`references/draw-component.md`, sezione Disegno, passi 3 e 6). Il passo 4 della sezione «Aggiungere un asse a un container esistente» usa già `createComponent`, mentre il Disegno no. La lettura delle celle (`readVariantCells` nell'adattatore Penpot di `group_variants`) parte da `penpot.library.local.components`, quindi una board che non è componente non viene vista.

## Acceptance Criteria

1. **Ogni cella di DC è un componente con il suo nome prima del raggruppamento**
   **Given** un componente da disegnare con DC (dal contratto o libero), con due o più celle `Component / Axis=Value` oppure una cella sola senza assi
   **When** si segue la reference di DC dalla prima cella al raggruppamento
   **Then** ogni cella è resa componente nella chiamata che la costruisce; la sua verifica, in una chiamata separata, controlla che l'istanza principale sia un componente principale e si chiami esattamente come è stata costruita; `group_variants` raggruppa al primo tentativo (o risponde `singolo` per la cella senza assi)
2. **Un nome cambiato da Penpot si corregge prima del raggruppamento (P14)**
   **Given** una cella il cui nome, dopo il passaggio a componente, è diverso da quello costruito (es. `StatusPill / StatusPill / status=done`)
   **When** la verifica della cella legge il nome
   **Then** la reference dice di rinominare l'istanza principale col nome costruito e di rileggerlo in una chiamata successiva; la cella non passa al raggruppamento finché il nome non coincide
3. **La regola è scritta dove la si legge**
   **Given** la skill `pds-design`
   **When** si leggono la sezione Disegno di `draw-component.md` e «Limiti da ricordare» di `kit-wrappers.md`
   **Then** il passo delle celle nomina il passaggio a componente e la verifica del nome; il passo del raggruppamento dice che `group_variants` legge solo componenti della library, quindi una board non resa componente non si trova; i limiti hanno una riga su `createComponent`, che può leggere il `/` del nome come percorso, con la conseguenza; la copia installata in `.agents/skills/pds-design/` coincide con la fonte
4. **Prova dal vivo**
   **Given** un file Penpot duplicato, senza componenti omonimi
   **When** si disegnano con DC un componente con due celle e uno senza assi, seguendo solo la reference aggiornata
   **Then** `group_variants` risponde `raggruppato` per il primo e `singolo` per il secondo, al primo tentativo; nomi delle celle ed esiti sono riportati nel plan
5. **Oppure: non serve alcuna modifica, con la prova**
   **Given** la riproduzione
   **When** la si rifà sulla skill attuale
   **Then** il raggruppamento riesce già al primo tentativo, o la segnalazione era sbagliata, con l'evidenza nelle Notes — questo sostituisce 1–4

## Boundaries

- La procedura «Aggiungere un asse a un container esistente» non cambia: usa già `createComponent`, e il nome della cella lo danno i valori di variante.
- Il codice di `group_variants` non cambia; il suo messaggio d'errore resta l'Open question qui sotto.
- Nessun cambio a CD, VC né agli altri passi di DC. L'unico cambio fuori da `draw-component.md` è la riga su `createComponent` in «Limiti da ricordare» di `kit-wrappers.md`.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- skill — .agents/skills/pds-design/references/draw-component.md, Disegno (passi 3 e 6)
- skill — .agents/skills/pds-design/references/kit-wrappers.md, Limiti da ricordare
- story — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/story-badge-e-shopcard-con-le-due-strade.md (dove è emerso)
- report — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md, Osservazioni (P11, P14)

## Notes

- Open question: il messaggio di `group_variants`, quando trova board `Component / Axis=Value` che non sono componenti, potrebbe nominarle e dire di renderle componenti; è fuori dallo scope di questo bug, salvo decisione diversa durante il lavoro.
- Lo stesso giorno è emerso un secondo caso: un container vecchio rinominato ma con ancora il plugin data `contract = shop-card@1` risponde al nome del contratto, e `group_variants { "component": "shop-card" }` ha restituito `già raggruppato` sul container vecchio. Si è aggirato passando il nome del layer (`ShopCard`). Va solo ricordato nella reference, se serve: il plugin data lo gestisce `pds-code`.
- Spike 2.44 (2026-12-06, catalogo vuoto, file Penpot nuovo): riprodotto su StatusPill (P11). In più (P14): `createComponent` su una board `StatusPill / status=…` legge il nome come path e rinomina l'istanza principale in `StatusPill / StatusPill / status=…`; va rinominata a mano perché `group_variants` la trovi. Il 2026-11-03 su ShopCard il nome era rimasto invariato: il comportamento non è costante, quindi la reference rilegge il nome invece di presumerlo. Anche le celle senza assi (Badge, Button) sono state rese componenti. Report: `spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md`.
- Decision (2026-12-06): `hitl: true` — la prova dal vivo (criterio 4) si fa nella 2.42, non spostata nella 2.45.
- La fonte della skill è `skills/pds/pds-design/`; `.agents/skills/pds-design/` ne è la copia installata.
- Open question: `.claude/skills/pds-design/` è già indietro rispetto alla fonte (passo 3 di Disegno, righe del kit 0.6.0); si decide fuori da questo bug.
