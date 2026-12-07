// @vitest-environment node
/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { findPdsRoot, readThemeGates, readTokensDir } from "./theme-gates";

/**
 * Story 2.29, decisione 2: ogni famiglia non di sistema del tema ha il suo
 * pacchetto `@fontsource/*` nel `package.json` del pacchetto dei token e i suoi
 * `@import` in `fonts.css`. `extract_theme` scrive i due file insieme, ma il
 * pacchetto lo installa lo sviluppatore: senza questo gate un tema con una
 * famiglia nuova compila e a runtime il font manca in silenzio.
 *
 * Le regole di famiglia e slug sono quelle di `packages/scripts/src/shared/
 * extract-theme.ts` (il generatore): qui sono riscritte perché `packages/ui`
 * non dipende da `packages/scripts`. Se cambiano là, questo test è il posto
 * dove si vede.
 *
 * Le famiglie che il tema deve usare stanno nel file del consumatore
 * (`pds.theme_gates` → `font_families`, Story 1.8).
 */

const root = findPdsRoot();
const tokensSrc = readTokensDir(root);

/** Il pacchetto che contiene la cartella del tema: il primo antenato con un `package.json`. */
function packageOf(directory: string): string {
  return existsSync(join(directory, "package.json")) || dirname(directory) === directory ? directory : packageOf(dirname(directory));
}

const tokensRoot = packageOf(tokensSrc);
const fontsCss = readFileSync(join(tokensSrc, "fonts.css"), "utf8");
const themeCss = readFileSync(join(tokensSrc, "theme.css"), "utf8");
const tokensPackage = JSON.parse(readFileSync(join(tokensRoot, "package.json"), "utf8")) as {
  readonly name?: string;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
};

/** Le famiglie di sistema o generiche: nessun pacchetto, nessun `@import`. */
const GENERIC_FAMILIES = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "emoji",
  "math",
  "fangsong",
  "inherit",
  "initial",
  "unset",
]);

/** Una famiglia che il browser risolve da sé (niente file da scaricare). */
function isSystemOrGeneric(family: string): boolean {
  const normalized = family.trim().toLowerCase();
  return /^(ui-|system-|-apple)/.test(normalized) || GENERIC_FAMILIES.has(normalized);
}

/** "Noto Serif" → "noto-serif": il nome del pacchetto `@fontsource/*`. */
function fontsourceSlug(family: string): string {
  return family.toLowerCase().replace(/\s+/g, "-");
}

/** Le famiglie dichiarate dalle variabili `--font-*` del tema (i pesi `--font-weight-*` non sono famiglie). */
function themeFamilies(css: string): string[] {
  const families: string[] = [];
  for (const match of css.matchAll(/^\s*--font-(?!weight-)([\w-]+):\s*(.+);$/gm)) {
    for (const part of match[2]!.split(",")) {
      const family = part.trim().replace(/^["']|["']$/g, "");
      if (family.length > 0) families.push(family);
    }
  }
  return families;
}

/** I pacchetti `@fontsource/*` importati da un `fonts.css`. */
function importedPackages(css: string): string[] {
  return [...new Set([...css.matchAll(/@import\s+"(@fontsource\/[^"/]+)\//g)].map((match) => match[1]!))].sort();
}

/** I pacchetti dichiarati dal `package.json` del pacchetto dei token. */
function declaredPackages(pkg: typeof tokensPackage): Set<string> {
  return new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
}

/** Le famiglie non di sistema senza pacchetto o senza `@import`. */
function missingFontPackages(css: string, theme: string, pkg: typeof tokensPackage): string[] {
  const declared = declaredPackages(pkg);
  const imported = new Set(importedPackages(css));
  return [...new Set(themeFamilies(theme).filter((family) => !isSystemOrGeneric(family)))]
    .map((family) => ({ family, slug: fontsourceSlug(family) }))
    .flatMap(({ family, slug }) => {
      const problems: string[] = [];
      if (!declared.has(`@fontsource/${slug}`)) problems.push(`${family} → @fontsource/${slug} non è nel package.json di ${pkg.name}`);
      if (!imported.has(`@fontsource/${slug}`)) problems.push(`${family} → nessun @import di @fontsource/${slug} in fonts.css`);
      return problems;
    });
}

/** Un `@import` in `fonts.css` che nessun pacchetto dichiarato copre. */
function undeclaredImports(css: string, pkg: typeof tokensPackage): string[] {
  const declared = declaredPackages(pkg);
  return importedPackages(css).filter((name) => !declared.has(name));
}

/** Le famiglie dichiarate che il tema non usa. */
function absentFamilies(theme: string, expected: readonly string[]): string[] {
  const used = new Set(themeFamilies(theme));
  return expected.filter((family) => !used.has(family)).map((family) => `${family}: il tema non usa la famiglia`);
}

/** Il gate intero su un tema. */
function gateProblems(css: string, theme: string, pkg: typeof tokensPackage, expected: readonly string[]): string[] {
  return [
    ...absentFamilies(theme, expected),
    ...missingFontPackages(css, theme, pkg),
    ...undeclaredImports(css, pkg).map((name) => `@import di ${name} senza il pacchetto dichiarato`),
  ];
}

const { font_families: expectedFamilies } = readThemeGates(root);

describe("font del tema: una famiglia, un pacchetto (Story 2.29)", () => {
  it("ogni famiglia non di sistema del tema ha il suo @fontsource nel package.json dei token", () => {
    expect(missingFontPackages(fontsCss, themeCss, tokensPackage)).toEqual([]);
  });

  it("ogni @import di fonts.css ha il pacchetto dichiarato", () => {
    expect(undeclaredImports(fontsCss, tokensPackage)).toEqual([]);
  });

  it("il tema usa le famiglie attese (il test non è vacuo)", () => {
    expect(absentFamilies(themeCss, expectedFamilies)).toEqual([]);
  });
});

/** Un tema di prova che non è quello del repo. */
const OTHER_THEME = '  --font-sans: "Fira Sans", ui-sans-serif, sans-serif;\n  --font-weight-bold: 700;\n';
const OTHER_CSS = '@import "@fontsource/fira-sans/400.css";\n';
const OTHER_PACKAGE = { name: "@acme/tokens", dependencies: { "@fontsource/fira-sans": "^5.0.0" } };

describe("il gate dei font con altri valori (Story 1.8)", () => {
  it("verde: un tema diverso con la sua famiglia", () => {
    expect(gateProblems(OTHER_CSS, OTHER_THEME, OTHER_PACKAGE, ["Fira Sans"])).toEqual([]);
  });

  it("verde: un tema minimo, solo font di sistema e nessuna famiglia attesa", () => {
    expect(gateProblems("", "  --font-sans: ui-sans-serif, system-ui, sans-serif;\n", { name: "@acme/tokens" }, [])).toEqual([]);
  });

  it("rosso: una famiglia attesa che il tema non usa è nominata", () => {
    expect(gateProblems(OTHER_CSS, OTHER_THEME, OTHER_PACKAGE, ["Fira Sans", "Lora"])).toEqual([
      "Lora: il tema non usa la famiglia",
    ]);
  });

  it("rosso: una famiglia nuova senza pacchetto e senza @import non passa il gate", () => {
    const theme = `${OTHER_THEME}  --font-serif: "Noto Serif", serif;\n`;
    expect(missingFontPackages(OTHER_CSS, theme, OTHER_PACKAGE)).toEqual([
      "Noto Serif → @fontsource/noto-serif non è nel package.json di @acme/tokens",
      "Noto Serif → nessun @import di @fontsource/noto-serif in fonts.css",
    ]);

    // Un @import senza pacchetto è rosso anche da solo.
    const css = `${OTHER_CSS}@import "@fontsource/noto-serif/400.css";\n`;
    expect(undeclaredImports(css, OTHER_PACKAGE)).toEqual(["@fontsource/noto-serif"]);
  });

  it("verde: la famiglia nuova con pacchetto e @import passa", () => {
    const theme = `${OTHER_THEME}  --font-serif: "Noto Serif", serif;\n`;
    const css = `${OTHER_CSS}@import "@fontsource/noto-serif/400.css";\n`;
    const pkg = { ...OTHER_PACKAGE, dependencies: { ...OTHER_PACKAGE.dependencies, "@fontsource/noto-serif": "^5.3.0" } };
    expect(gateProblems(css, theme, pkg, ["Fira Sans", "Noto Serif"])).toEqual([]);
  });
});
