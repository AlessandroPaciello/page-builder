import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { readPdsConfig } from "../../../src/adapters/project/config";
import { DS_IMPORTS } from "../../fixtures/imports";
import { PDS_CONFIG } from "../../fixtures/pds-config";
import { PROJECT_ROOT } from "../../fixtures/project-root";

/** La matrice del campo `pds` (Story 1.3), su root temporanee, e il campo committato. */

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** Una root con `package.json` di quel contenuto; senza argomento, senza file. */
function rootWith(content?: string): string {
  const root = mkdtempSync(join(tmpdir(), "pds-config-"));
  roots.push(root);
  if (content !== undefined) writeFileSync(join(root, "package.json"), content);
  return root;
}

const rootWithField = (pds: unknown): string => rootWith(JSON.stringify({ name: "x", pds }));

function errorOf(root: string): string {
  try {
    readPdsConfig(root);
  } catch (error: unknown) {
    return (error as Error).message;
  }
  throw new Error("nessun errore");
}

const without = (key: keyof typeof PDS_CONFIG): Record<string, unknown> =>
  Object.fromEntries(Object.entries(PDS_CONFIG).filter(([name]) => name !== key));

describe("readPdsConfig", () => {
  it("campo completo: i valori come scritti", () => {
    const written = { ...PDS_CONFIG, tokens_dir: "./tokens/src/", storybook_command: " pnpm storybook " };
    expect(readPdsConfig(rootWithField(written))).toEqual(written);
  });

  it("gli specifier di import non sono percorsi: relativi con .., alias e package passano", () => {
    const written = { ...PDS_CONFIG, cn_import: "../../../lib/utils", variants_import: "@/lib/cva", story_types_import: "@storybook/react" };
    expect(readPdsConfig(rootWithField(written))).toEqual(written);
  });

  it("senza a11y_baseline: la chiave non c'è", () => {
    const config = readPdsConfig(rootWithField(without("a11y_baseline")));
    expect(config).toEqual(without("a11y_baseline"));
    expect(config).not.toHaveProperty("a11y_baseline");
  });

  it.each(Object.keys(PDS_CONFIG).filter((key) => key !== "a11y_baseline") as (keyof typeof PDS_CONFIG)[])("senza %s: nomina la chiave e il file", (key) => {
    const root = rootWithField(without(key));
    expect(errorOf(root)).toContain(`- ${key}: manca`);
    expect(errorOf(root)).toContain(join(root, "package.json"));
  });

  it.each([
    ["numero", "tokens_dir", 3, "tokens_dir: deve essere una stringa"],
    ["stringa vuota", "ui_package", "", "ui_package: non può essere vuota"],
    ["solo spazi", "storybook_command", "  ", "storybook_command: non può essere vuota"],
    ["percorso vuoto", "contracts_dir", "", "contracts_dir: non può essere vuota"],
    ["assoluto", "contracts_dir", "/tmp/x", "contracts_dir: deve essere un percorso relativo"],
    ["assoluto Windows", "contracts_dir", "C:\\x", "contracts_dir: deve essere un percorso relativo"],
    ["con ..", "ui_components_dir", "a/../../b", 'ui_components_dir: non può contenere ".."'],
    ["con .. e backslash", "a11y_baseline", "..\\b.md", 'a11y_baseline: non può contenere ".."'],
    ["non lista", "scan_dirs", "packages", "scan_dirs: deve essere una lista di percorsi"],
    ["lista vuota", "scan_dirs", [], "scan_dirs: non può essere una lista vuota"],
    ["elemento errato", "scan_dirs", ["ok", "../x"], 'scan_dirs[1]: non può contenere ".."'],
    ["null", "a11y_baseline", null, "a11y_baseline: deve essere una stringa"],
  ])("%s: nomina la chiave e il motivo", (_label, key, value, message) => {
    expect(errorOf(rootWithField({ ...PDS_CONFIG, [key]: value }))).toContain(message);
  });

  it("chiave sconosciuta: la nomina", () => {
    expect(errorOf(rootWithField({ ...PDS_CONFIG, token_dir: "x" }))).toContain("token_dir: chiave sconosciuta");
  });

  it("più errori: le nomina tutte", () => {
    const message = errorOf(rootWithField({ ...without("tokens_dir"), ui_package: 1, token_dir: "x" }));
    for (const line of ["tokens_dir: manca", "ui_package: deve essere una stringa", "token_dir: chiave sconosciuta"]) expect(message).toContain(line);
  });

  it.each([
    ["una stringa", "x"],
    ["una lista", []],
    ["null", null],
  ])("campo pds che è %s: errore col file", (_label, value) => {
    const root = rootWithField(value);
    expect(errorOf(root)).toContain("il campo deve essere un oggetto");
    expect(errorOf(root)).toContain(join(root, "package.json"));
  });

  it.each([
    ["senza campo pds", '{ "name": "x" }', 'Manca il campo "pds"'],
    ["JSON che non è un oggetto", "null", 'Manca il campo "pds"'],
    ["non JSON", "{ pds", "non è un JSON valido"],
    ["assente", undefined, "Manca il file"],
  ])("package.json %s: dice cosa manca e il path", (_label, content, message) => {
    const root = rootWith(content);
    expect(errorOf(root)).toContain(message);
    expect(errorOf(root)).toContain(join(root, "package.json"));
  });
});

describe("il campo pds committato", () => {
  it("dichiara la convenzione di import del design system", () => {
    const config = readPdsConfig(PROJECT_ROOT);
    expect({ cn: config.cn_import, variants: config.variants_import, storyTypes: config.story_types_import }).toEqual(DS_IMPORTS);
  });

  it("è valido e i suoi percorsi esistono", () => {
    const config = readPdsConfig(PROJECT_ROOT);
    const paths = [config.tokens_dir, config.ui_components_dir, config.contracts_dir, config.theme_gates, ...config.scan_dirs, config.a11y_baseline];
    for (const path of paths) {
      if (path !== undefined) expect(existsSync(join(PROJECT_ROOT, path)), path).toBe(true);
    }
  });
});
