---
id: 45
type: bug
title: "Strada dal design: un componente nuovo con assi non si raggruppa senza contratto"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [42]
assignee: ""
refined: true
hitl: true
risk: medium
severity: P2
tracker_id: "138"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/138"
tracker_status: backlog
---

# Strada dal design: un componente nuovo con assi non si raggruppa senza contratto

## Description

Su un catalogo senza il contratto del componente, la strada dal design non chiude per nessun componente con assi: `group_variants` si ferma perché la matrice attesa viene solo dal contratto, e CD si ferma sulle celle sciolte perché vuole un container già raggruppato. Lo spike 2.44 l'ha aggirata scrivendo il contratto dai nomi delle celle prima di raggruppare (P10). Atteso: senza contratto `group_variants` raggruppa le celle leggendo proprietà e valori dai loro nomi, poi CD legge il container come oggi. La prova dal vivo richiede una persona: apre Penpot, duplica il file e conferma prima del raggruppamento.

## Reproduction

Spike 2.44, 2026-12-06: worktree `test/pds-clean-slate`, catalogo vuoto, file Penpot nuovo (2.18.3).

1. Con DC libero, disegnare 7 celle `StatusPill / status=<valore>` e renderle componenti (vedi 2.42).
2. Chiamare `group_variants { "component": "StatusPill" }`.
3. Risultato: rifiuto «nessun contratto … la matrice attesa si calcola dal contratto. I contratti sono [].», nessuna scrittura.
4. Passare a CD: la lettura trova celle sciolte e la reference dice di fermarsi e chiedere a DC di raggruppare.
5. Stallo. Aggiramento usato: contratto scritto a mano dai nomi delle celle, server riavviato, poi `group_variants` → `raggruppato`. Stessa cosa sulla LinkedCard (asse `linked`).

Atteso: al passo 2 `group_variants` raggruppa le 7 celle con l'asse `status`; CD legge il container e propone `status-pill@1`.

Per un componente senza assi (Badge, Button) la strada chiude già: CD legge la cella sola senza raggruppamento.

## Cause Hypothesis

Il nucleo di `group_variants` risolve il contratto prima di leggere le celle (`resolveContract` in `core/group-variants.ts`) e lancia un errore quando non c'è: la matrice, la cella di partenza e i valori ammessi vengono tutti dal contratto. La reference di DC dà per scontato il contratto («la matrice attesa viene dal contratto»), anche sulla strada libera, dove il contratto arriva dopo con CD.

## Acceptance Criteria

1. **Senza contratto si raggruppa dai nomi delle celle**
   **Given** un file Penpot duplicato con due o più celle componente `Comp / asse=valore[, asse=valore]`, coerenti fra loro, e nessun contratto che risponda al nome
   **When** si chiama `group_variants { "component": "<Comp>" }`
   **Then** risponde `raggruppato`: un container `Comp`, una proprietà per ogni asse dei nomi, una variante per cella, nessun `variantError`, token e istanze annidate intatti; l'esito dice che la matrice viene dai nomi delle celle, e le combinazioni dei valori visti non disegnate sono in `notDrawn` come nota; `component` è il kebab del nome delle celle (`status-pill`), `container` il nome del layer (`StatusPill`)
2. **Senza contratto un set sbagliato è ancora un rifiuto che nomina la cella**
   **Given** celle senza contratto con un difetto: una cella a cui manca una proprietà che le altre hanno (o ne ha una in più), due celle con gli stessi valori, una cella sola con proprietà nel nome, uno `state` fuori da quelli ammessi, celle con nomi di componente diversi
   **When** si chiama `group_variants`
   **Then** il rifiuto nomina la cella e il problema, e nessuna scrittura parte
3. **Senza contratto una cella sola senza assi resta singola**
   **Given** una cella componente senza `/` nel nome e nessun contratto
   **When** si chiama `group_variants`
   **Then** risponde `singolo` e non scrive
4. **Con un contratto non cambia niente**
   **Given** un componente il cui contratto risponde al nome
   **When** si chiama `group_variants`
   **Then** matrice, controlli (valori fuori contratto, cella di partenza, assi di rendering) ed esiti sono quelli di oggi, e i test esistenti passano senza modifiche
5. **La strada dal design chiude: DC → `group_variants` → CD**
   **Given** la riproduzione, su un file duplicato con catalogo senza quel contratto
   **When** si seguono DC, il raggruppamento e CD come dicono le reference
   **Then** si arriva al container raggruppato e al contratto scritto da CD senza aggiramenti; dopo il riavvio del server (finché vale la 2.43) `group_variants` sullo stesso nome risponde `già raggruppato` e `verify_component` dà solo il blocco atteso «manca il contratto» (plugin data, a VC); nomi ed esiti nel plan
6. **La regola è scritta dove la si legge**
   **Given** la skill `pds-design` e la descrizione dello strumento
   **When** si leggono il passo 2 («Libero») e il passo 6 di `draw-component.md`, «Il raggruppamento è una chiamata» in `kit-wrappers.md` e la descrizione di `group_variants`
   **Then** dicono che senza contratto la matrice viene dai nomi delle celle e il default si sceglie dopo, in CD; la copia in `.agents/skills/pds-design/` coincide con la fonte
7. **I test coprono il caso**
   **Given** la suite di `packages/scripts`
   **When** gira
   **Then** un test che fallisce sul codice di oggi copre il raggruppamento senza contratto, e uno copre ogni rifiuto del criterio 2 e il `singolo` del criterio 3
8. **Oppure: non serve alcuna modifica, con la prova**
   **Given** la riproduzione
   **When** la si rifà sul codice attuale
   **Then** il raggruppamento senza contratto riesce già, o la segnalazione era sbagliata, con l'evidenza nelle Notes — questo sostituisce 1–7

## Boundaries

- `describe_component` non aggrega le celle sciolte (Decision dell'epica, 2026-11-01): CD legge solo il container raggruppato o la cella sola.
- `group_variants` resta l'unica scrittura su Penpot e non scrive plugin data né token.
- Gli assi di rendering non cambiano: li sposta la 2.46.
- Il ricaricamento dei contratti nel server è della 2.43.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md, Notes (Decision 2026-11-01 sul lettore)
- report — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md, Flusso (DC/CD StatusPill e LinkedCard) e Osservazioni (P10)
- skill — .agents/skills/pds-design/references/draw-component.md, Prima di disegnare (passo 2) e Disegno (passo 6)
- skill — .agents/skills/pds-design/references/kit-wrappers.md, Cosa cambia rispetto al kit
- skill — .agents/skills/pds-design/references/contract-from-design.md, Lettura
- bug — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/bug-dc-raggruppa-celle-che-non-sono-componenti.md (prerequisito)

## Notes

- Decision (2026-12-06): senza contratto `group_variants` raggruppa dai nomi delle celle; scartata la strada «CD dalle celle sciolte», che contraddice la Decision del 2026-11-01 sul lettore.
- Decision (2026-12-06): `hitl: true` — la prova dal vivo (criterio 5) è di questo ticket.
- Decision (2026-12-06): senza contratto l'ordine delle proprietà e dei valori è quello in cui compaiono nei nomi delle celle; una cella con le stesse proprietà in ordine diverso non è un rifiuto.
- Senza contratto non c'è cella di partenza da controllare: il default di ogni asse lo chiede CD al designer.
- La fonte della skill è `skills/pds/pds-design/`; `.agents/skills/pds-design/` ne è la copia installata.
