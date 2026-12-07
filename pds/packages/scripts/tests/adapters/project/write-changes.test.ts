import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { pathProblem } from "../../../src/adapters/project/write-changes";

/** I limiti dei path dei `Change` (Story 2.24, voce `Change.path` della review 2.20). */

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "pds-paths-"));
  roots.push(root);
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const COMPONENTS = "packages/ui/src/domains";
const DIR = `${COMPONENTS}/badge`;

describe("pathProblem", () => {
  it.each([`${DIR}/Badge.styles.ts`, `${DIR}/parts/Icon.tsx`])("verde: %s", (path) => {
    expect(pathProblem(tempRoot(), COMPONENTS, "badge", path)).toBeUndefined();
  });

  it.each([
    ["assoluto", "/etc/passwd"],
    ["con ..", `${DIR}/../shop-card/ShopCard.tsx`],
    ["con .", `${DIR}/./Badge.tsx`],
    ["con segmento vuoto", `${DIR}//Badge.tsx`],
    ["con backslash e ..", `${DIR}\\..\\x.ts`],
    ["con backslash dentro la cartella", `${DIR}/sub\\x.ts`],
    ["la cartella stessa", DIR],
    ["un altro componente", "packages/ui/src/domains/badge-x/BadgeX.tsx"],
    ["fuori da domains", "packages/ui/src/index.ts"],
    ["unità Windows", "C:/x.ts"],
  ])("rosso: %s", (_label, path) => {
    expect(pathProblem(tempRoot(), COMPONENTS, "badge", path)).toBeDefined();
  });

  it("rosso: un nome di componente con / o ..", () => {
    expect(pathProblem(tempRoot(), COMPONENTS, "../x", `${DIR}/Badge.tsx`)).toBeDefined();
    expect(pathProblem(tempRoot(), COMPONENTS, "a/b", "packages/ui/src/domains/a/b/X.tsx")).toBeDefined();
  });

  it("rosso: la cartella del componente è un symlink fuori da domains", () => {
    const root = tempRoot();
    const outside = tempRoot();
    mkdirSync(join(root, "packages/ui/src/domains"), { recursive: true });
    symlinkSync(outside, join(root, DIR));
    expect(pathProblem(root, COMPONENTS, "badge", `${DIR}/Badge.tsx`)).toMatch(/symlink/);
  });

  it("rosso: il file è un symlink (aggiorna scriverebbe fuori dal repo)", () => {
    const root = tempRoot();
    const outside = join(tempRoot(), "fuori.ts");
    writeFileSync(outside, "x\n");
    mkdirSync(join(root, DIR), { recursive: true });
    symlinkSync(outside, join(root, DIR, "Badge.styles.ts"));
    expect(pathProblem(root, COMPONENTS, "badge", `${DIR}/Badge.styles.ts`)).toMatch(/symlink/);
  });

  it("rosso: la cartella del componente è un symlink verso un componente vicino", () => {
    const root = tempRoot();
    mkdirSync(join(root, "packages/ui/src/domains/shop-card"), { recursive: true });
    symlinkSync(join(root, "packages/ui/src/domains/shop-card"), join(root, DIR));
    expect(pathProblem(root, COMPONENTS, "badge", `${DIR}/Badge.tsx`)).toMatch(/symlink/);
  });

  it("verde: la cartella del componente esiste davvero", () => {
    const root = tempRoot();
    mkdirSync(join(root, DIR, "parts"), { recursive: true });
    expect(pathProblem(root, COMPONENTS, "badge", `${DIR}/parts/Icon.tsx`)).toBeUndefined();
  });
});

describe("pathProblem — cartella dalla configurazione", () => {
  it.each(["lib/componenti", "./lib/componenti/"])("verde con %s", (componentsDir) => {
    expect(pathProblem(tempRoot(), componentsDir, "badge", "lib/componenti/badge/Badge.tsx")).toBeUndefined();
  });

  it("rosso: un path della cartella di page-builder non sta in quella configurata", () => {
    expect(pathProblem(tempRoot(), "lib/componenti", "badge", `${DIR}/Badge.tsx`)).toBeDefined();
  });
});
