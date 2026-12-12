<!-- bmad:context -->
<!-- Verified 2026-12-10 against c0c7fe3. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## page-builder

Riscrittura greenfield full-TypeScript del page builder (Next.js + Turborepo, workspace `apps/*` + `packages/*`). Il design system sta in `pds/`, un workspace pnpm a sé che page-builder usa con `link:`. Planning e ticket vivono nell'albero v7 in `_bmad-output/`. Lingua di comunicazione: Italiano.

## Policy

- Non usare `docs/legacy/` come grounding per story o decisioni tecniche: descrive la codebase precedente (penpot-design-system, Strapi+JHipster) ed è riferimento storico.
- Apri le PR verso `develop`, non verso `main` (che è il default branch); il merge lo fa una persona.

## Where things are

- Due iniziative: `initiative-page-builder` (app) e `initiative-design-system` (`pds/`). Quella attiva è personale, in `_bmad/custom/config.user.toml` → `[core].active_initiative`.
- Albero ticket: `_bmad-output/initiative-*/` — `tickets/tickets.toml`, cartelle `epic-*/` con envelope + `tickets/` (entry e plan).
- Interroga l'albero: `uv run _bmad/method/scripts/tickets.py --project-root . status` (senza argomento = iniziativa attiva).
- Store ticket: GitHub Issues via `gh` CLI, repo `AlessandroPaciello/page-builder`; config in `_bmad/custom/ticketing-store-config.toml`.
- Contratto "cosa" (spec-kernel, fa da PRD): `_bmad-output/initiative-page-builder/spec-page-builder/SPEC.md` (+ companions).
- Cercando documentazione, parti da `docs/README.md`: rimanda ai documenti in `_bmad-output/`.

## Running and verifying

- `pnpm build|test|lint|check-types` dalla root passano anche da `pds/`; `pnpm install` dalla root non installa `pds/` (lo fa `pnpm pds:build`).
- Nel devcontainer Postgres è già attivo su `localhost:5432` e Docker non c'è: non lanciare `pnpm db:start`. Fuori dal devcontainer, avvialo prima dei comandi `db:*`.
- CI: `.github/workflows/ci.yml`.

## Conventions that differ from defaults

- Stato di una story (v7): nel frontmatter del plan `story-*-plan.md` (`status`, `baseline_revision`), non in un campo `Status` di uno story file — lo story file v6 non esiste più.
- Tracking con Sofia (`bmad-agent-po`) e l'albero ticket; `epics.md` + `sprint-status.yaml` sono archiviati in `initiative-page-builder/archive-v6/` (fonti, non vive).
- Le skill `pds-*` e `bmad-git-flow` si modificano in `skills/` e si ricopiano identiche in `.agents/skills/` e `.claude/skills/`.

## Known pitfalls

- I percorsi v6 (`_bmad-output/planning-artifacts/`, `_bmad-output/implementation-artifacts/`) non esistono più: il contenuto è in `initiative-page-builder/`.
- Crea i worktree sotto `/workspaces/page-builder`, non in `/home/vscode`: lì spariscono quando il container viene ricreato.

<!-- /bmad:context -->

## Scrittura dei ticket e dei documenti BMad

- Il formato è quello dei template di BMad. Non modificare i file sotto `.agents/skills/`: gli adattamenti del team passano dagli override di BMad in `_bmad/custom/` (`rules.toml` per le regole comuni, `<skill>.toml` per un singolo workflow).
- `pnpm bmad:check` controlla l'albero dei ticket (gira anche in CI, job `bmad-tree`).

## Controllo dei segreti

- gitleaks è l'unico controllo dei segreti (repo privato, piano Free): gate nel job `secrets` della CI, hook pre-commit con lefthook. Un falso positivo va in `.gitleaksignore` o nell'allowlist di `.gitleaks.toml`, con il perché; mai `--no-verify` come abitudine. Dettagli: README, sezione "Controllo dei segreti".
