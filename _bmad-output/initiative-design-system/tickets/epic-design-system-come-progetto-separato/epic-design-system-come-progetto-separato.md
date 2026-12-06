---
type: epic
title: "Il design system come progetto separato"
parent: initiative-design-system
covers: [R1, R2, R3, R4, R5, R6, R11]
sources: []
companions: []
risk: medium
refined: false
---

# Il design system come progetto separato

## Description

Il progetto `pds/` di questo repo, con workspace pnpm proprio, esegue la pipeline pds senza percorsi di page-builder: i punti di scrittura, gli import dei file generati, i registri, il pacchetto dei contratti, la root del server e i gate del tema vengono dalla configurazione. Una verifica nella CI prova l'isolamento.

## Outcome

La pipeline rigenera tema e un componente da una root diversa da quella di page-builder, e `pds/` passa installazione, build e test copiato in una cartella vuota.

## Done when

- Il progetto `pds/` esiste con workspace, lockfile e `turbo.json` propri, fuori dai glob del workspace della root.
- La pipeline rigenera tema e almeno un componente da una root diversa, con la CI verde.
- Il codice di `pds/` non contiene percorsi di page-builder.
- Una verifica nella CI copia `pds/` in una cartella vuota fuori dal repo e installa, compila e testa senza vedere altro.
- Il server `pds` dichiara la root attiva e legge le chiavi dalla fonte unica di configurazione.

## Boundaries

- Fuori: il contratto di componente e le icone (epica 2), le skill e il formato del modulo (epica 3), la pubblicazione del pacchetto (epica 4).
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/scripts` di page-builder passano a `pds/`; `packages/contracts` resta di page-builder; owner: questa epica per `pds/`, epic-page-builder-passa-al-pacchetto per il passaggio di page-builder.
- Must not change: il namespace plugin data `pagebuilder` nei file Penpot.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries

## Notes

- Decision: 2026-12-06 — la fonte unica della configurazione è il campo `pds` del `package.json` della root del progetto (committato, validato con zod); il server lo legge, le skill lo leggono tramite uno strumento MCP e `bmad setup pds` lo scrive; il `.env` resta per i valori di macchina. L'epica 3 aspetta che lo strumento di lettura esista.
- Waits on page-builder 2.46 (assi di rendering senza modificare pds) e 2.54 (regole delle skill pds) perché cambiano ciò che si sposta; è un'altra iniziativa, quindi non sta in `after`.
