---
type: epic
title: "Il contratto di componente e le icone"
parent: initiative-design-system
covers: [R7, R8]
sources: []
companions: []
risk: medium
refined: false
---

# Il contratto di componente e le icone

## Description

I componenti di libreria hanno un contratto di componente (assi, field, slot) versionato con la semver del pacchetto, senza fingerprint, separato dal contratto dell'editor, che lo richiama; esiste una convenzione per le icone.

## Outcome

Un componente di libreria che non è un blocco dell'editor ha il suo contratto senza `SCHEMA_VERSION`, e mostra un'icona scelta per nome.

## Done when

- Un componente di libreria ha un contratto di componente versionato con la semver del pacchetto e senza fingerprint.
- Un contratto si riferisce all'asse di un altro e dichiara field obbligatori per un valore d'asse.
- Il contratto dell'editor richiama il contratto di componente.
- Un componente mostra un'icona scelta per nome, con la convenzione documentata.

## Boundaries

- Fuori: l'isolamento e la configurazione della pipeline (epica 1).
- Touch point: `packages/contracts` di page-builder (contratto dell'editor); owner: epic-page-builder-passa-al-pacchetto per l'adozione.
- Must not change: i contratti dell'editor già salvati (`SCHEMA_VERSION` e fingerprint dei blocchi).

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries
