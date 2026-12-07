// @vitest-environment node
/// <reference types="node" />
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { findPdsRoot, readThemeGates, readTokensDir, type ThemeGates } from "./theme-gates";

/** La lettura del file di `pds.theme_gates` (Story 1.8), su root temporanee, e il file committato. */

const VALUES: ThemeGates = {
  roles: ["surface"],
  contrast_floors: { surface: 3 },
  contrast_pairs: [{ foreground: "ink", surfaces: ["paper"] }],
  theme_variants: ["season-winter.css"],
  font_families: ["Fira Sans"],
  stories: ["ui/src/**/*.stories.tsx"],
  stylesheet: "ui/src/globals.css",
};

const roots: string[] = [];

afterEach(() => {
  vi.unstubAllEnvs();
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** Una root col campo `pds` e, se dato, il contenuto del file dei valori in `gates.json`. */
function rootWith(content?: string, pds: unknown = { theme_gates: "gates.json" }): string {
  const root = mkdtempSync(join(tmpdir(), "theme-gates-"));
  roots.push(root);
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x", pds }));
  if (content !== undefined) writeFileSync(join(root, "gates.json"), content);
  return root;
}

const rootWithValues = (values: unknown): string => rootWith(JSON.stringify(values));

function errorOf(root: string): string {
  try {
    readThemeGates(root);
  } catch (error: unknown) {
    return (error as Error).message;
  }
  throw new Error("nessun errore");
}

const without = (key: keyof ThemeGates): Record<string, unknown> =>
  Object.fromEntries(Object.entries(VALUES).filter(([name]) => name !== key));

describe("readThemeGates", () => {
  it("file completo: i valori come scritti", () => {
    expect(readThemeGates(rootWithValues(VALUES))).toEqual(VALUES);
  });

  it("solo roles e stories non possono essere vuote", () => {
    const minimal = { ...VALUES, contrast_floors: {}, contrast_pairs: [], theme_variants: [], font_families: [] };
    expect(readThemeGates(rootWithValues(minimal))).toEqual(minimal);
  });

  it.each([
    ["chiave assente", {}, "manca"],
    ["percorso assoluto", { theme_gates: "/tmp/gates.json" }, "percorso relativo"],
    ["percorso con ..", { theme_gates: "../gates.json" }, 'non può contenere ".."'],
  ])("pds.theme_gates, %s: nomina file e chiave", (_label, pds, message) => {
    const root = rootWith(undefined, pds);
    const error = errorOf(root);
    expect(error).toContain("pds.theme_gates");
    expect(error).toContain(join(root, "package.json"));
    expect(error).toContain(message);
  });

  it.each([
    ["assente", undefined, "Manca"],
    ["non JSON", "{ roles", "non è un JSON valido"],
  ])("file %s: nomina file e chiave", (_label, content, message) => {
    const root = rootWith(content);
    const error = errorOf(root);
    expect(error).toContain(message);
    expect(error).toContain(join(root, "gates.json"));
    expect(error).toContain("pds.theme_gates");
  });

  it.each(Object.keys(VALUES) as (keyof ThemeGates)[])("senza %s: nomina il file e la chiave", (key) => {
    const root = rootWithValues(without(key));
    expect(errorOf(root)).toContain(`- ${key}: manca`);
    expect(errorOf(root)).toContain(join(root, "gates.json"));
  });

  it.each([
    ["chiave sconosciuta", { ...VALUES, floors: {} }, "floors: chiave sconosciuta"],
    [
      "chiave sconosciuta in una coppia",
      { ...VALUES, contrast_pairs: [{ foreground: "ink", surfaces: ["paper"], floor: 3 }] },
      "contrast_pairs[0].floor: chiave sconosciuta",
    ],
    ["pavimento sotto 3", { ...VALUES, contrast_floors: { surface: 2.9 } }, "contrast_floors.surface: non può stare sotto 3:1"],
    ["roles vuota", { ...VALUES, roles: [] }, "roles: non può essere una lista vuota"],
    ["stories vuota", { ...VALUES, stories: [] }, "stories: non può essere una lista vuota"],
    ["superfici vuote", { ...VALUES, contrast_pairs: [{ foreground: "ink", surfaces: [] }] }, "contrast_pairs[0].surfaces: non può"],
    ["glob fuori dalla root", { ...VALUES, stories: ["../x/**/*.stories.tsx"] }, 'stories[0]: non può contenere ".."'],
    ["non oggetto", [], "il file deve essere un oggetto"],
  ])("%s: nomina il file e la chiave", (_label, values, message) => {
    const root = rootWithValues(values);
    expect(errorOf(root)).toContain(message);
    expect(errorOf(root)).toContain(join(root, "gates.json"));
  });
});

describe("readTokensDir", () => {
  /** Una root col campo `pds` dato e i file del tema indicati sotto `tema/`. */
  function rootWithTheme(pds: unknown, files: readonly string[]): string {
    const root = rootWith(undefined, pds);
    mkdirSync(join(root, "tema"));
    for (const file of files) writeFileSync(join(root, "tema", file), "");
    return root;
  }

  it("la cartella di pds.tokens_dir", () => {
    const root = rootWithTheme({ tokens_dir: "tema" }, ["theme.css", "fonts.css"]);
    expect(readTokensDir(root)).toBe(join(root, "tema"));
  });

  it.each([
    ["assente", {}, "manca"],
    ["assoluta", { tokens_dir: "/tmp/tema" }, "percorso relativo"],
  ])("pds.tokens_dir %s: nomina file e chiave", (_label, pds, message) => {
    const root = rootWithTheme(pds, []);
    expect(() => readTokensDir(root)).toThrow(message);
    expect(() => readTokensDir(root)).toThrow(`pds.tokens_dir di ${join(root, "package.json")}`);
  });

  it.each([
    ["theme.css", ["fonts.css"]],
    ["fonts.css", ["theme.css"]],
  ])("cartella senza %s: nomina il file e la chiave", (missing, files) => {
    const root = rootWithTheme({ tokens_dir: "tema" }, files);
    expect(() => readTokensDir(root)).toThrow(join(root, "tema", missing));
    expect(() => readTokensDir(root)).toThrow("pds.tokens_dir");
  });
});

describe("findPdsRoot", () => {
  it("senza PDS_ROOT: il primo antenato col campo pds", () => {
    const root = rootWith();
    const nested = join(root, "packages", "ui");
    mkdirSync(nested, { recursive: true });
    writeFileSync(join(nested, "package.json"), '{ "name": "ui" }');
    // `undefined` prende il default del parametro: la PDS_ROOT dell'ambiente va tolta.
    vi.stubEnv("PDS_ROOT", "");
    expect(findPdsRoot(nested, undefined)).toBe(root);
    expect(findPdsRoot(nested, "")).toBe(root);
  });

  it("PDS_ROOT vince sugli antenati e deve essere assoluta", () => {
    const other = rootWith();
    expect(findPdsRoot(rootWith(), other)).toBe(other);
    expect(() => findPdsRoot(other, "relativa")).toThrow("PDS_ROOT deve essere un percorso assoluto");
  });
});

describe("il file committato", () => {
  it("è valido, e il tema e lo stylesheet che indica esistono", () => {
    const root = findPdsRoot();
    expect(() => readTokensDir(root)).not.toThrow();
    expect(existsSync(join(root, readThemeGates(root).stylesheet))).toBe(true);
  });
});
