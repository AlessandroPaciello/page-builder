import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import { PATHS } from "../../../src/adapters/project/paths";

/**
 * Ogni chiave di `src/adapters/project/paths.ts` punta a un file o una cartella
 * esistente: uno spostamento dei dati o dei package vicini che dimentica il
 * modulo unico fallisce qui, nominando la chiave e il path — non più tardi,
 * in un comando vero con un ENOENT.
 */

/** Le chiavi il cui path non esiste, come `chiave → path`. */
function missingPaths(paths: Readonly<Record<string, string>>): string[] {
  return Object.entries(paths)
    .filter(([, path]) => !existsSync(path))
    .map(([key, path]) => `${key} → ${path}`);
}

describe("PATHS", () => {
  it.each(Object.entries(PATHS))("%s punta a un path esistente", (key, path) => {
    expect(existsSync(path), `PATHS.${key} → ${path} non esiste`).toBe(true);
  });

  it("nessuna chiave punta a un path inesistente", () => {
    expect(missingPaths(PATHS)).toEqual([]);
  });

  it("caso rosso: un path inesistente è segnalato con la chiave e il path", () => {
    const ghost = join(tmpdir(), "scripts-paths-test-inesistente", "theme.css");
    expect(missingPaths({ ghost, packageRoot: PATHS.packageRoot })).toEqual([`ghost → ${ghost}`]);
  });
});

/** I `.ts`/`.tsx` non di test sotto `dir` che nominano `packages/`. */
function filesNamingPackages(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .filter((file) => readFileSync(join(dir, file), "utf8").includes("packages/"))
    .sort();
}

describe("nessun percorso del progetto nel codice", () => {
  it("nessun sorgente di src/ contiene `packages/`: i percorsi vengono dal campo pds", () => {
    expect(filesNamingPackages(join(PATHS.packageRoot, "src"))).toEqual([]);
  });

  it("caso rosso: un file che lo nomina è segnalato, un test no", () => {
    const dir = mkdtempSync(join(tmpdir(), "pds-no-paths-"));
    try {
      writeFileSync(join(dir, "a.ts"), 'const x = "packages/ui";\n');
      writeFileSync(join(dir, "a.test.ts"), 'const x = "packages/ui";\n');
      expect(filesNamingPackages(dir)).toEqual(["a.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
