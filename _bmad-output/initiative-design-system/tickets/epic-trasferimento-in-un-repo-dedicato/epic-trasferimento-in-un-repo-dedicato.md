---
type: epic
title: "Il design system ha un repo dedicato"
parent: initiative-design-system
covers: [R15]
sources: []
companions: []
risk: medium
refined: false
---

# Il design system ha un repo dedicato

## Description

Il progetto `pds/` si trasferisce in un repo dedicato con la sua storia git (`git filter-repo` o subtree), il contesto BMad e il devcontainer installati, le issue aperte trasferite e la CI verde; il modulo pds (`skills/pds/`) si sposta con lui.

## Outcome

Il design system vive in un repo suo, e page-builder e bmad-ui lo usano come pacchetto pubblicato.

## Done when

- Il repo dedicato ha la storia di `pds/`, il contesto BMad e il devcontainer.
- Le issue aperte del design system sono trasferite.
- La CI del repo nuovo è verde.
- page-builder e bmad-ui usano il pacchetto pubblicato dal repo nuovo.

## Boundaries

- Fuori: nuove funzionalità del design system.
- Touch point: `skills/pds/*`, il plugin `pds` nel marketplace, le issue di `AlessandroPaciello/page-builder`; owner: questa epica.
- Decision aperta: il server `pds` come `bin` del pacchetto o submodule; consigliato il `bin`.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries

## Notes

- Open question: server `pds` dopo il trasferimento — `bin` del pacchetto (consigliato) o submodule.
