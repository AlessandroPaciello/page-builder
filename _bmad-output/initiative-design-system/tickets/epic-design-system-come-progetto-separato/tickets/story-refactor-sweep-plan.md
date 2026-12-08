---
title: 'Refactor sweep'
type: 'chore'
ticket: '11'
created: '2026-12-07'
status: 'built'
baseline_revision: '5567bb6bc17332cd79defac4e52d02ae21c1cf8d'
route: 'oneshot'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Le story dell'epica hanno lasciato avanzi: un catalogo di token di prova copiato tre volte, `pnpm/action-setup@v4` su Node 20, una voce di catalogo non più usata e voci rinviate non allineate.

**Approach:** Scope approvato il 2026-12-07, solo pulizia, senza cambi di comportamento. Si chiude ora: (1) una sola fixture del catalogo per `memory-ports.ts`, `server.test.ts` e `regenerate-other-root.test.ts`; (2) `pnpm/action-setup@v5` nei due job; (3) via `storybook` dal catalogo di `pnpm-workspace.yaml`; (4) riga di chiusura in `deferred-work.md` per i contratti di prova (fatti nella 1.9); (5) controllo a video di `storybook dev`, segnalando i difetti prima di correggerli. Si riporta a `deferred-work.md`: spezzare `core/verify.ts`, la prova dal vivo di `verify_component` su `badge`, i percorsi vecchi nelle skill `pds-*` citati dalla 1.12. Fuori scope: il testo delle skill `pds-*`; i rilievi già respinti in review.

</frozen-after-approval>

## Implementation Notes

Oneshot: modifiche meccaniche, ben sotto le 100 righe aggiunte o cambiate.

- La fixture unica è `FIXTURE_CATALOG` in `tests/fixtures/components.ts`, accanto a `SCALE`; sostituisce `MEMORY_CATALOG` e i due `CATALOG`. Il test di rigenerazione ora riceve due colori in più (`accent`, `muted`).
- Verde: `check-types`, `lint`, `test`, `build` in `pds/` e alla root, `scripts/check-pds-isolation.sh`; `pnpm install --frozen-lockfile` non cambia il lockfile.
- Storybook `dev`: il pannello browser non si collegava; controllo fatto con un Chromium headless nella scratchpad. Le 31 story rendono con tema e Inter, senza errori in console. Un difetto: `Domains/Checkbox` da sola mostra solo un trattino; riportato a `deferred-work.md`, non corretto.

## Plan Change Log

## Review Triage Log

Giro 1 (quick): high 0, medium 0, low 2, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---------|----------|-------|----------|
| La riga di chiusura in `deferred-work.md` dice che `@app/` compare solo nei casi rossi di un test | low | patch | compare anche in gate, commenti e README di `pds/`: ora dice che non restano import veri |
| La voce originale della 1.5 resta senza segno di chiusura | low | respinto | la chiusura in coda è lo scope approvato e `deferred-work.md` si aggiorna solo in coda |

## Verification

**Commands:**
- `pnpm --dir pds check-types && pnpm --dir pds lint && pnpm --dir pds test && pnpm --dir pds build` -- expected: verde
- `pnpm install --frozen-lockfile && pnpm check-types && pnpm lint && pnpm test && pnpm build` (con `SKIP_ENV_VALIDATION=1`) -- expected: verde, lockfile invariato

**Manual checks:**
- `pnpm storybook` dalla root: componenti ed editor stilati, nessun errore in console
- CI della PR: job `ci` e `pds-isolation` verdi senza l'avviso su Node 20
