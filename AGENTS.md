<!-- bmad:context -->
<!-- Verified 2026-12-12 against 884b851. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## page-builder

Riscrittura greenfield full-TypeScript del page builder (Next.js + Turborepo, workspace `apps/*` + `packages/*`). Il design system sta in `pds/`, un workspace pnpm a sé che page-builder usa con `link:`. Planning, ticket e BMad stanno nel repo `page-builder-planning`, radice del workspace che contiene questa cartella. Lingua di comunicazione: Italiano.

## Policy

- Apri le PR verso `develop`, non verso `main` (che è il default branch); il merge lo fa una persona.

## Where things are

- Documentazione di progetto (SPEC, architettura, UX): repo `page-builder-planning`, in `_bmad-output/initiative-page-builder/`.
- Baseline di accessibilità: [`a11y-baseline.md`](https://github.com/AlessandroPaciello/page-builder-planning/blob/main/_bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md), nel workspace `../_bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md`.

## Running and verifying

- `pnpm build|test|lint|check-types` dalla root passano anche da `pds/`; `pnpm install` dalla root non installa `pds/` (lo fa `pnpm pds:build`).
- Nel devcontainer Postgres è già attivo su `localhost:5432` e Docker non c'è: non lanciare `pnpm db:start`. Fuori dal devcontainer, avvialo prima dei comandi `db:*`.
- CI: `.github/workflows/ci.yml`.

## Conventions that differ from defaults

- Le skill `pds-*` e `bmad-git-flow` si modificano nel repo `page-builder-modules`; si installano alla radice del workspace con `npx skills add`.

<!-- /bmad:context -->

## Controllo dei segreti

- gitleaks è l'unico controllo dei segreti (repo privato, piano Free): gate nel job `secrets` della CI, hook pre-commit con lefthook. Un falso positivo va in `.gitleaksignore` o nell'allowlist di `.gitleaks.toml`, con il perché; mai `--no-verify` come abitudine. Dettagli: README, sezione "Controllo dei segreti".
