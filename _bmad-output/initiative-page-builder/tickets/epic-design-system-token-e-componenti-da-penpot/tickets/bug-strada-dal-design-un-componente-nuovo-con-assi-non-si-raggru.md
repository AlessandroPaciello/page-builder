---
id: 45
type: bug
title: "Strada dal design: un componente nuovo con assi non si raggruppa senza contratto"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [42]
refined: false
hitl: false
risk: medium
tracker_id: "138"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/138"
tracker_status: backlog
---

# Strada dal design: un componente nuovo con assi non si raggruppa senza contratto

## Description

Su un catalogo senza il contratto del componente, `group_variants` si ferma perché calcola la matrice attesa dal contratto (`resolveContract`, `core/group-variants.ts:96`), mentre CD vuole un container già raggruppato e si ferma sulle celle sciolte: la strada DC libero → CD → raggruppamento non chiude per nessun componente con assi. Lo spike 2.44 l'ha aggirata scrivendo il contratto dai nomi delle celle prima di raggruppare (P10). Parte dopo la 2.42, che rende componenti le celle di DC; dopo CD il server va riavviato finché la 2.43 non decide.

## Requirements

Verify: Su un file Penpot duplicato con celle sciolte `Comp / asse=valore` e nessun contratto, seguendo DC e CD si arriva al container raggruppato e al contratto scritto da CD senza aggiramenti; un set incompleto è ancora rifiutato nominando la cella.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
