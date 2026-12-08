---
tracker_id: "170"
remote: "https://github.com/AlessandroPaciello/page-builder/issues/170"
type: epic
title: "page-builder usa i componenti del design system"
parent: initiative-page-builder
covers: [R3]
sources: []
companions: []
after: []
risk: medium
refined: true
---

# page-builder usa i componenti del design system

## Description

`apps/web` usa ancora componenti generici scritti a mano, avanzi dello scaffold, per login, registrazione, menu utente, cambio tema e notifiche. Questa epica sostituisce Input, Button, Label e DropdownMenu con quelli della libreria in `pds/`, disegnati in Penpot dove mancano, prima che l'epica 3 costruisca le composizioni dell'editor. Skeleton e Toaster sono due story nel backlog, senza scadenza.

## Outcome

Chi usa page-builder fa login, registrazione, menu utente e cambio tema con i componenti del design system, e le composizioni dell'editor possono contare su Button e menu della libreria.

## Requirements

- R1 (parent R3): Input, Button, Label e DropdownMenu usati da `apps/web` vengono dalla libreria del design system tramite un ingresso pubblico, e la copia scritta a mano non esiste più. Si dimostra cercando gli import e i file in `packages/ui/src/editor` senza trovarne.
- R2 (parent R3): login, registrazione, menu utente, uscita e cambio tema si comportano come prima, e rispettano la a11y baseline; gli errori dei form sono legati al campo e annunciati. Si dimostra con i test di `apps/web` e la prova da tastiera.
- R3 (parent R3): l'aspetto di ogni componente sostituito è quello disegnato in Penpot, accettato a video. Si dimostra con le schermate prima e dopo, il confronto Storybook–Penpot e il giudizio dell'utente.

## Constraints

- C1: ciò che servirebbe anche a un altro progetto sta in `pds/`; ciò che conosce page-builder resta in page-builder.
- C2: la dipendenza va solo da page-builder verso `pds/`.
- C3: nessuna seconda libreria UI parallela al design system (iniziativa, Boundaries).

## Done when

- `packages/ui/src/editor` non contiene più Input, Button, Label né DropdownMenu, e `apps/web` li importa dalla libreria.
- Login, registrazione, menu utente, uscita e cambio tema funzionano nell'app avviata.
- L'utente ha accettato a video ogni componente sostituito, in tema chiaro, su desktop e mobile.
- `pnpm check-types`, `pnpm lint`, `pnpm test` e `pnpm build` sono verdi.

## Boundaries

- Fuori: Skeleton e Toaster (backlog); le composizioni dell'editor (epica 3); il tema scuro, che oggi non ha colori nei token.
- Fuori: la story 2.32 completa la libreria ma non cambia `apps/web`: la sostituzione sta qui.
- Touch point: `pds/` — componenti, ingresso pubblico, generazione; owner: initiative-design-system per contratto di componente e icone.
- Touch point: `packages/contracts` — contratti dell'editor di Input e Button; owner: epic-design-system-token-e-componenti-da-penpot.
- Must not change: il menu a tendina resta su Base UI, con portale, `Escape`, frecce e ritorno del focus.

## References

- parent — _bmad-output/initiative-page-builder/initiative-page-builder.md, section Requirements
- initiative — _bmad-output/initiative-design-system/tickets/epic-contratto-di-componente-e-icone/epic-contratto-di-componente-e-icone.md
- companion — _bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md
- companion — _bmad-output/initiative-page-builder/spec-page-builder/design-system.md, section Layering e confini

## Notes

- Decision: 2026-12-07 — epica di page-builder, non del design system (che lascia fuori `editor/`) né dell'epica 2 (in chiusura); va prima dell'epica 3, perché la 3.5 deve usare solo la libreria e `PageList` ha un menu azioni.
- Decision: 2026-12-07 — la 7.1 è il percorso di prova e parte quando si toccano i form.
- Decision: 2026-12-07 — il `placeholder` obbligatorio si soddisfa con testi veri nei form; il contratto non cambia.
- Decision: 2026-12-07 — l'accessibilità degli errori dei form (voce di `deferred-work.md`) entra nella 7.1.
- Decision: 2026-12-07 — controllo a video solo in tema chiaro; con la sostituzione i ritocchi `dark:` dei componenti a mano si perdono ed è accettato.
- Decision: 2026-12-07 — 7.2, 7.3 e 7.4 aspettano l'epica 2 di initiative-design-system; `after` non raggiunge un'altra iniziativa, quindi il blocco è la domanda `unknown` di ogni entry.
- Decision: 2026-12-07 — nessun blocco sull'intera epica: 7.2–7.4 usano le correzioni 2.49–2.53 di scaffold e story; la 7.1 può partire subito.
- Assumption: la 7.1 tocca l'export pubblico di `pds/packages/ui` e il suo test mentre l'epica 1 del design system è aperta; si coordina con la sua verifica di isolamento.
- Decision: 2026-12-07 — `apps/web` non ha test: li crea la 7.1 sui form e le story successive li estendono.
- Decision: 2026-12-07 — il Button con sola icona è dell'epica 2 di initiative-design-system; la 7.2 lo usa e non cambia il contratto per questo.
- Decision: 2026-12-07 — l'epica si chiude con i controlli locali e il giudizio a video: non esiste ancora un deploy (rifiutato il requisito di produzione e quello del job `docker` su `main`).
- Open question: quando `editor/` non ha più componenti generici, `packages/ui` resta per le composizioni dell'editor o il `globals.css` passa in `apps/web`? Proposta: resta, perché la 3.5 ci mette le composizioni. Si decide alla chiusura dell'ultimo tra questa epica, Skeleton e Toaster.
- Decision: 2026-12-08 — le correzioni 2.49–2.53 sono diventate 8.4–8.8 di initiative-design-system: 7.2, 7.3 e 7.4 non le hanno più in `after` (non raggiunge un'altra iniziativa) e la loro domanda `unknown` le nomina insieme all'epica 2 del design system. Cade anche l'`after` dell'epica intera verso l'epica 2 di page-builder. Sostituisce le Decision del 2026-12-07 sulle correzioni 2.49–2.53.
