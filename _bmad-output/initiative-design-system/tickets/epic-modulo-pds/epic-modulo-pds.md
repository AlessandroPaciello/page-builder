---
type: epic
title: "Il modulo pds si installa con bmad setup"
parent: initiative-design-system
covers: [R9, R10]
sources: []
companions: []
risk: medium
refined: false
---

# Il modulo pds si installa con bmad setup

## Description

Le skill `pds-design` e `pds-code` non contengono percorsi né nomi di pacchetto di page-builder e leggono le chiavi del modulo dalla fonte unica; il modulo passa dal formato v6 (`pds-setup`, `module.yaml`) al formato `bmod.toml` e si installa con `bmad setup pds`.

## Outcome

`bmad setup pds` installa il modulo su un progetto vuoto e le skill usano le chiavi di configurazione al posto dei percorsi di page-builder.

## Done when

- Il testo delle skill non contiene percorsi né nomi di pacchetto di page-builder.
- Le chiavi del modulo hanno default uguali al layout attuale e vengono dalla fonte unica.
- Il modulo ha `bmod.toml`, record del modulo, help e `retired.toml` con `pds-setup`.
- `bmad setup pds` installa il modulo su un progetto vuoto.

## Boundaries

- Fuori: lo spostamento di `skills/pds/` nel repo dedicato (epica 7).
- Fuori: `bmad-git-flow`.
- Touch point: `skills/pds/*` e il plugin `pds` nel marketplace; owner: questa epica.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries
