import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { withGeneratedCssHeader } from "../../../src/core";
import { themePathProblem, writeThemeFiles } from "../../../src/adapters/project/write-theme";

/** I limiti dei path dei file del tema (Story 2.26): la stessa logica di `write-changes.ts`, sulla cartella del tema. I path sono relativi a `tokens_dir`. */

const TOKENS = "pds/packages/tokens/src";

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "pds-theme-paths-"));
  roots.push(root);
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("themePathProblem", () => {
  it.each(["theme.css", "themes/brand-ocean.css", "fonts.css", "tokens.generated.ts", "themes/light.css"])("verde: %s", (path) => {
    expect(themePathProblem(tempRoot(), TOKENS, path)).toBeUndefined();
  });

  it.each([
    ["assoluto", "/etc/passwd"],
    ["con ..", "../x.css"],
    ["con .", "./theme.css"],
    ["con segmento vuoto", "theme//x.css"],
    ["con backslash", "theme\\x.css"],
    ["unità Windows", "C:/x.css"],
  ])("rosso: %s", (_label, path) => {
    expect(themePathProblem(tempRoot(), TOKENS, path)).toBeDefined();
  });

  it("rosso: il file è un symlink (scriverebbe fuori dal repo)", () => {
    const root = tempRoot();
    const outside = join(tempRoot(), "fuori.css");
    writeFileSync(outside, "x\n");
    mkdirSync(join(root, "pds/packages/tokens/src"), { recursive: true });
    symlinkSync(outside, join(root, "pds/packages/tokens/src", "theme.css"));
    expect(themePathProblem(root, TOKENS, "theme.css")).toMatch(/symlink/);
  });
});

describe("writeThemeFiles", () => {
  it("scrive i file validi e restituisce i path relativi alla root nell'ordine dato", () => {
    const root = tempRoot();
    const written = writeThemeFiles(root, TOKENS, [
      { path: "theme.css", content: withGeneratedCssHeader("a {}\n") },
      { path: "fonts.css", content: withGeneratedCssHeader("@import \"x\";\n") },
    ]);
    expect(written).toEqual(["pds/packages/tokens/src/theme.css", "pds/packages/tokens/src/fonts.css"]);
  });

  it("un file con `..` → errore e niente scritto", () => {
    const root = tempRoot();
    expect(() => writeThemeFiles(root, TOKENS, [{ path: "../index.ts", content: "x\n" }])).toThrow(/segmenti "\.\."/);
  });

  it("sovrascrive solo un file con il marker: senza marker è un errore", () => {
    const root = tempRoot();
    mkdirSync(join(root, "pds/packages/tokens/src"), { recursive: true });
    writeFileSync(join(root, "pds/packages/tokens/src", "theme.css"), "mio\n");
    expect(() => writeThemeFiles(root, TOKENS, [{ path: "theme.css", content: "nuovo\n" }])).toThrow(/senza il marker/);

    writeFileSync(join(root, "pds/packages/tokens/src", "theme.css"), withGeneratedCssHeader("vecchio\n"));
    expect(writeThemeFiles(root, TOKENS, [{ path: "theme.css", content: withGeneratedCssHeader("nuovo\n") }])).toEqual(["pds/packages/tokens/src/theme.css"]);
  });
});

describe("writeThemeFiles — cartella dalla configurazione", () => {
  it.each([
    ["design/tema", "design/tema/theme.css"],
    ["./design/tema/", "design/tema/theme.css"],
    [".", "theme.css"],
  ])("tokens_dir %s → %s", (tokensDir, expected) => {
    const root = tempRoot();
    expect(writeThemeFiles(root, tokensDir, [{ path: "theme.css", content: "x\n" }])).toEqual([expected]);
    expect(existsSync(join(root, expected))).toBe(true);
  });
});
