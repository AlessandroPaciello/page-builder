---
type: epic
title: "Il design system come progetto separato"
parent: initiative-design-system
covers: [R1, R2, R3, R4, R5, R6, R11, R16, R17]
sources: []
companions: []
risk: medium
refined: true
status: done
---

# Il design system come progetto separato

## Description

Il progetto `pds/` di questo repo, con workspace pnpm proprio, esegue la pipeline pds senza percorsi di page-builder: i punti di scrittura, gli import dei file generati, i registri, il pacchetto dei contratti, la root del server e i gate del tema vengono dalla configurazione. Una verifica nella CI prova l'isolamento.

## Outcome

La pipeline rigenera tema e un componente da una root diversa da quella di page-builder, e `pds/` passa installazione, build e test copiato in una cartella vuota.

## Requirements

- R1 (parent R1): i punti in cui la pipeline scrive o scansiona tema e componenti (cartella dei token e dei componenti, file generati, comando di rigenerazione) si leggono dalla configurazione del progetto; nel codice di `pds/` nessun percorso di page-builder. Si dimostra con la pipeline che rigenera tema e un componente da una root diversa da quella di page-builder.
- R2 (parent R2): gli import nei file generati (utility `cn`, variante, tipi di Storybook, profondità delle cartelle per componente) sono una convenzione dichiarata dal progetto, non scritta nel generatore. Si dimostra con un componente generato che compila con la convenzione del DS e con una diversa.
- R3 (parent R3): i registri di default (classificazione dei field, assi di rendering, ordine di build, raggruppamento, server) si passano come parametro; un test non richiede di sostituire moduli. Si dimostra con i test della pipeline senza `vi.mock` sui registri.
- R4 (parent R4): il pacchetto dei contratti e la sua radice sono del progetto consumatore e la pipeline li riceve da configurazione (`contracts_dir`, `contracts_package`); i nomi dei file dentro la radice restano convenzione del nucleo. Si dimostra con una pipeline che scrive i contratti in un pacchetto con nome diverso da quello di page-builder.
- R5 (parent R5): il server `pds` lavora su una root esplicita che sa dichiarare, e skill e server leggono le chiavi da una fonte unica. Si dimostra con uno strumento che restituisce la root attiva e con lo stesso valore letto da skill e server.
- R6 (parent R6): i gate del tema (ruoli, font, coppie minime di contrasto, accessibilità delle story, Storybook) tengono le regole nel progetto e prendono i valori dal consumatore. Si dimostra con un gate verde su un tema che non è quello di page-builder.
- R7 (parent R11): il progetto `pds/` è isolato: copiato in una cartella vuota fuori dal repo, installa, compila e passa i test senza vedere altro. Si dimostra con una verifica nella CI.
- R8 (parent R16): durante lo spostamento page-builder usa i pacchetti di `pds/` con `link:` e la sua CI resta verde, senza copia parallela. Si dimostra con build, test ed editor di page-builder verdi dopo ogni spostamento.
- R9 (parent R17): la pipeline tiene le regole separate dagli accessi esterni (Penpot, disco, MCP), senza cambiare il comportamento degli strumenti. Si dimostra con ogni strumento provato con sostituti in memoria al posto di Penpot, disco e server MCP, e con un controllo nella CI che diventa rosso se una regola importa un accesso esterno.

## Constraints

- C1 (parent C1): una sola libreria UI; page-builder non ne tiene una copia parallela.
- C2 (parent C2): il namespace plugin data `pagebuilder` nei file Penpot non si rinomina.
- C3 (parent C3): i contratti dell'editor e `@app/contracts` restano al progetto consumatore; il DS li raggiunge solo da configurazione.
- C5 (parent C5): `pds/` non entra nei glob del workspace della root e non condivide `catalog:` né `@app/config` con page-builder.
- C6 (parent C6): ogni lettura, verifica e scrittura di file generati passa da uno strumento MCP.

## Done when

- Il progetto `pds/` esiste con workspace, lockfile e `turbo.json` propri, fuori dai glob del workspace della root.
- La pipeline rigenera tema e almeno un componente da una root diversa, con la CI verde.
- Il codice di `pds/` non contiene percorsi di page-builder.
- Una verifica nella CI copia `pds/` in una cartella vuota fuori dal repo e installa, compila e testa senza vedere altro.
- Il server `pds` dichiara la root attiva e legge le chiavi dal campo `pds` del `package.json` del progetto.
- Dopo ogni spostamento, build, test ed editor di page-builder restano verdi con `link:` verso `pds/`.
- Ogni strumento del server `pds` si prova con sostituti in memoria, e il controllo dei confini è rosso se una regola importa un accesso esterno.

## Boundaries

- Fuori: il contratto di componente e le icone (epica 2), le skill e il formato del modulo (epica 3), la pubblicazione del pacchetto (epica 4).
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/scripts` di page-builder passano a `pds/`; `packages/contracts` resta di page-builder; owner: questa epica per `pds/`, epic-page-builder-passa-al-pacchetto per il passaggio di page-builder.
- Must not change: il namespace plugin data `pagebuilder` nei file Penpot.

## References

- parent — _bmad-output/initiative-design-system/initiative-design-system.md, section Requirements
- initiative — _bmad-output/initiative-design-system/initiative-design-system.md, section Boundaries

## Notes

- Decision: 2026-12-06 — la fonte unica della configurazione è il campo `pds` del `package.json` della root del progetto (committato, validato con zod); il server lo legge, le skill lo leggono tramite uno strumento MCP e `bmad setup pds` lo scrive; il `.env` resta per i valori di macchina. L'epica 3 aspetta che lo strumento di lettura esista.
- Decision: 2026-12-06 — tracer: lo spike 1.1 su `link:` + Next 16 + Turborepo, poi la story 1.2 (nasce `pds/` con `tokens`, page-builder verde con `link:`). In parallelo dopo la 1.3: 1.4, 1.5, 1.6 e 1.8. Rischio più alto: 1.1 e 1.9; se lo spike fallisce cambiano la 1.2, la 1.9 e l'epica 6.
- Decision: 2026-12-06 — spike 1.1: `link:` regge con Next 16 (Turbopack) e Turborepo per un workspace pnpm separato in `pds/` alla root del repo: install, build, standalone, dev (watch) e test verdi, senza `transpilePackages` e senza toccare `turbopack.root` o `outputFileTracingRoot`. Servono tre accorgimenti, da portare nella 1.2 e nella 1.9: (1) `inputs` con `$TURBO_ROOT$/pds/...` nei task di page-builder che leggono `pds/`, altrimenti la cache di turbo riusa build stantie in silenzio; (2) un passo di build di `pds/` prima di quello di page-builder, anche in CI e nel Dockerfile, con un secondo `pnpm install` in `pds/`; (3) `resolve.dedupe` per react in vitest e Storybook, per evitare due copie di React. Nessuna story cambia strada; `file:` e l'inclusione nei glob del workspace non servono. Report: `tickets/spike-un-pacchetto-fuori-dal-workspace-di-page-builder-si-compila-report.md`.
- Decision: 2026-12-06 — dall'affinamento della 1.2: il punto (3) dello spike (`resolve.dedupe` per react in vitest e Storybook) entra nella 1.9 e non nella 1.2, perché `tokens` non ha react; si prova lì con Storybook.
- Decision: 2026-12-07 — entra la 1.12 (ports & adapters), tra la 1.9 e la 1.10: lo spostamento resta da solo e la verifica di isolamento si fa sulla struttura finale. Forma: `core/` (regole pure, tema compreso), `app/` (un caso d'uso per strumento e le interfacce verso Penpot, progetto e contratti), `adapters/` (`penpot/`, `project/`, `mcp/`) e `main.ts`. Fuori dalla 1.12: spezzare `core/verify.ts`.
- Decision: 2026-12-07 — l'attesa su page-builder 2.46 e 2.54 è chiusa: sono entrambe fatte.
- Decision: 2026-12-07 — la 1.7 è chiusa come fatta, assorbita dalla 1.5: contratti, sezioni e assi di rendering sono ingressi obbligatori del nucleo, caricati dal server; i test della pipeline non usano `vi.mock` sui registri (R3). Nessun lavoro né plan propri.
- Decision: 2026-12-07 — la 1.9 porta in CI `check-types`, `lint` e `test` di `pds/` (la CI per `pds/` fa solo install e build, e spostata la pipeline non girerebbero più) e dà ai test dati di prova propri; la 1.10 si verifica sulla PR verso `develop`, perché la CI parte sulle PR e su `main`.
- Decision: 2026-12-07 — dalla pianificazione della 1.8: i gate di contrasto e font restano in `packages/ui` e nella 1.8 escono solo i valori; li sposta in `pds/` la 1.9, insieme al lettore dei valori.
- Decision: 2026-12-07 — dalla review della 1.8: con `PDS_ROOT` i gate leggono i valori di quel progetto ma controllano il tema di questo repo; la 1.9, che li sposta, fa venire anche il tema da `tokens_dir` della root attiva.
- Decision: 2026-12-08 — epica chiusa: i sette punti del Done when sono verificati con prove eseguite il 2026-12-08 (RETROSPECTIVE.md, verdetto accepted-with-open-items). Le voci aperte vanno alle epiche 2, 3 e 6, come elencato nelle azioni della retrospettiva.
