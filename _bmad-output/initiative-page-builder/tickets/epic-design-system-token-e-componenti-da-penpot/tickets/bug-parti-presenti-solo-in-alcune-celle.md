---
id: 53
type: bug
title: "Parti presenti solo in alcune celle"
parent: epic-design-system-token-e-componenti-da-penpot
covers: [R2]
after: [50, 51]
refined: false
hitl: false
risk: medium
tracker_id: "146"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/146"
tracker_status: backlog
---

# Parti presenti solo in alcune celle

## Description

Una parte presente solo in alcune varianti si rende in tutte, senza condizione né avviso, e l'ordine delle parti è l'unione delle celle (P30: `position`, `states`, `message` della LinkedCard). `when` accetta solo field, non valori d'asse. È la voce «non instradata» della 2.29: il primo passo è la regola di deduzione (parte assente per un valore d'asse → condizione su quell'asse).

## Requirements

Verify: Una parte presente solo per un valore di un asse è resa solo per quel valore nello scaffold e nelle story, con l'ordine del disegno; un caso che la regola non copre è un avviso che nomina parte e celle; test rosso/verde.

## References

- parent — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/epic-design-system-token-e-componenti-da-penpot.md
- _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri-report.md
