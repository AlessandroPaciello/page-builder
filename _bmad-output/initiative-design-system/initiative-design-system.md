---
type: initiative
title: "Design system come libreria importabile"
sources: []
companions: []
risk: medium
---

# Design system come libreria importabile

## Description

Il design system oggi vive dentro page-builder: la pipeline pds (`packages/scripts`), i token (`packages/tokens`), i componenti (`packages/ui/src/domains`) e Storybook sono pacchetti privati del monorepo, con i percorsi scritti nel codice. Questa iniziativa li porta in un repo dedicato che pubblica un pacchetto di componenti; page-builder e bmad-ui diventano progetti che lo usano, e bmad-ui è il primo. I requisiti si scrivono dal report dello spike 2.44 dell'iniziativa page-builder e dalle note qui sotto.

## Outcome

Un progetto ospite (bmad-ui per primo) installa il pacchetto pubblicato e mostra i componenti con il loro tema, senza adottare la pipeline pds né Tailwind v4.

## Done when

- Il repo del design system esegue la pipeline pds (tema e almeno un componente rigenerati) con la CI verde, senza percorsi di page-builder nel codice.
- Il pacchetto è pubblicato (JS, tipi, CSS compilato e tema), con react e base-ui forniti dal progetto ospite.
- bmad-ui installa il pacchetto pubblicato e rende i componenti con il tema, senza Tailwind v4 nel proprio build.
- page-builder usa il pacchetto al posto dei suoi domini e token locali, con l'editor che continua a funzionare.

## Boundaries

- Fuori: l'editor del page builder (`packages/ui/src/editor`), i blocchi Puck e le composizioni dell'editor: restano in page-builder.
- Fuori: il lavoro dentro bmad-ui oltre all'adozione del pacchetto (le sue schermate e i suoi flussi).
- Touch point: `packages/tokens`, `packages/ui/src/domains`, `packages/scripts`, `packages/contracts` di page-builder — oggi dell'epica `epic-design-system-token-e-componenti-da-penpot`; il passaggio di proprietà si decide quando questa iniziativa è divisa in epiche.
- Must not change: una sola libreria UI; page-builder non ne tiene una copia parallela.

## References

- spike — _bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri.md (il suo report è l'input dei requisiti)
- initiative — _bmad-output/initiative-page-builder/initiative-page-builder.md, section Boundaries (touch point del design system)
- companion — _bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md
- design — https://github.com/AlessandroPaciello/bmad-ui (primo progetto ospite)

## Notes

- Decision: 2026-12-06 — iniziativa a sé accanto a page-builder, non un'epica di page-builder né sotto un'iniziativa padre: ha un risultato diverso (un pacchetto pubblicato) e più utilizzatori. Si divide in epiche dopo lo spike 2.44.
- Decision: 2026-12-06 — i ticket restano su GitHub Issues di `AlessandroPaciello/page-builder` finché il repo del design system non esiste. L'iniziativa attiva resta `initiative-page-builder` finché lo spike non è chiuso.
- Assumption: bozza delle epiche, in ordine — (1) repo DS e pipeline portabile; (2) pacchetto pubblicabile, con uno spike sulla strada CSS (b) in testa; (3) bmad-ui adotta il pacchetto; (4) page-builder passa al pacchetto. Si conferma al momento della divisione.
- Open question: pipeline portabile — i percorsi oggi sono scritti nel codice (`packages/scripts/src/shared/paths.ts:23` → `packages/tokens/src`, `packages/scripts/src/core/generate.ts:30` → `packages/ui/src/domains`); l'elenco completo viene dallo spike 2.44 (criterio 4b).
- Open question: distribuzione — i pacchetti oggi sono `private@0.0.0` con dipendenze `catalog:`. Serve una build come libreria (JS + tipi, react e base-ui come dipendenze del progetto ospite) e la pubblicazione, per esempio su GitHub Packages.
- Open question: CSS — strada (b), CSS già compilato più il tema dei token nel pacchetto, così il progetto ospite non adotta Tailwind v4. Da verificare: reset/preflight, conflitti di classi (prefisso), layer CSS, temi via data-attribute. È la parte più rischiosa e non dipende da pds: candidata a uno spike in testa all'epica del pacchetto, anche in parallelo al 2.44.
- Open question: contratti — un componente di libreria che non è un blocco dell'editor deve avere un contratto? Risponde lo spike 2.44 (criterio 4a).
- Decision: 2026-12-06 — dallo spike 2.44 (report approvato nei verdetti): il componente di libreria ha un **contratto di componente** (assi, field, slot; semver del pacchetto, senza fingerprint) separato dal contratto dell'editor, che lo richiama. Risponde alla open question sui contratti qui sopra.
- Decision: 2026-12-06 — i punti da rendere configurabili sono i sette gruppi della sezione «Risposte» (b) del report dello spike 2.44; rispondono alla open question sulla pipeline portabile qui sopra.
- Requisiti in arrivo dallo spike 2.44 (verdetto *libreria*): P2 `classifyField` senza seam; P18 il gate prende ruoli, font e coppie minime dal consumatore; P27 convenzione per le icone (pacchetto come Lucide, dove si sceglie il nome); P32 un contratto si riferisce all'asse di un altro; P33 field obbligatori per un valore d'asse (unione discriminata); P41 palette `status-*` e card fluide da riportare in bmad-ui (epica di adozione); P42 niente `SCHEMA_VERSION`/fingerprint per componenti che non sono blocchi.
