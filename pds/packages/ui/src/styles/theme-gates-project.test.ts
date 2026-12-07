// @vitest-environment node
/// <reference types="node" />
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import type { ThemeGates } from "./theme-gates";

/**
 * I gate di contrasto e dei font con `PDS_ROOT` su un altro progetto: tema
 * (`pds.tokens_dir`) e valori (`pds.theme_gates`) sono i suoi. Le due suite
 * vere girano in un processo a parte, su una root temporanea.
 */

const uiRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const vitest = join(dirname(createRequire(import.meta.url).resolve("vitest/package.json")), "vitest.mjs");

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const VALUES: ThemeGates = {
  roles: ["brand"],
  contrast_floors: {},
  contrast_pairs: [],
  theme_variants: [],
  font_families: ["Fira Sans"],
  stories: ["ui/**/*.stories.tsx"],
  stylesheet: "ui/globals.css",
};

/** Un progetto con il tema in `design/src`; `brand` è il colore sotto il testo bianco. */
function project(brand: string, tokensDir = "design/src"): string {
  const root = mkdtempSync(join(tmpdir(), "theme-project-"));
  roots.push(root);
  writeFileSync(join(root, "package.json"), JSON.stringify({ pds: { tokens_dir: tokensDir, theme_gates: "gates.json" } }));
  writeFileSync(join(root, "gates.json"), JSON.stringify(VALUES));
  mkdirSync(join(root, "design", "src"), { recursive: true });
  writeFileSync(join(root, "design", "package.json"), JSON.stringify({ name: "@acme/tokens", dependencies: { "@fontsource/fira-sans": "^5.0.0" } }));
  writeFileSync(
    join(root, "design", "src", "theme.css"),
    `:root {\n  --color-brand: ${brand};\n  --color-brand-foreground: #FFFFFF;\n  --font-sans: "Fira Sans", sans-serif;\n}\n`,
  );
  writeFileSync(join(root, "design", "src", "fonts.css"), '@import "@fontsource/fira-sans/400.css";\n');
  return root;
}

/** Lancia le due suite con quella `PDS_ROOT`. */
function runGates(root: string): { status: number | null; output: string } {
  const result = spawnSync(process.execPath, [vitest, "run", "src/styles/theme-contrast.test.ts", "src/styles/fonts.test.ts"], {
    cwd: uiRoot,
    env: { ...process.env, PDS_ROOT: root, NO_COLOR: "1", FORCE_COLOR: "0" },
    encoding: "utf8",
    timeout: 60_000,
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe("gate del tema con PDS_ROOT su un altro progetto", () => {
  it("verde: un tema che non ha i ruoli né i font di pds", () => {
    const { status, output } = runGates(project("#111111"));
    expect(status, output).toBe(0);
  }, 90_000);

  it("rosso: un tema sotto soglia nomina il ruolo", () => {
    const { status, output } = runGates(project("#EEEEEE"));
    expect(status, output).not.toBe(0);
    expect(output).toMatch(/brand: #EEEEEE su #FFFFFF = .* sotto 4\.5:1/);
  }, 90_000);

  it("rosso: tokens_dir senza theme.css nomina il file e la chiave", () => {
    const root = project("#111111", "design/altrove");
    const { status, output } = runGates(root);
    expect(status, output).not.toBe(0);
    expect(output).toContain(join(root, "design", "altrove", "theme.css"));
    expect(output).toContain("pds.tokens_dir");
  }, 90_000);
});
