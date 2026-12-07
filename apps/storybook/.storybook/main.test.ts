import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { findPdsRoot, readThemeGates } from "../../../packages/ui/src/styles/theme-gates.ts";
import config from "./main";

/**
 * Pin della configurazione Storybook (Story 2.11, review Loop 2):
 * - i glob `stories` devono risolvere ad almeno una story (Story 2.18: il
 *   dropdown dell'editor), altrimenti la build esce 0 con zero story e
 *   nessun test lo segnala;
 * - l'addon a11y deve restare registrato (criterio "pannello a11y attivo");
 * - i glob vengono dal file di `pds.theme_gates` (Story 1.8);
 * - gli stessi glob devono restare in parità con lo smoke gate
 *   (packages/ui/src/stories.smoke.test.tsx), altrimenti story navigabili
 *   restano senza gate o viceversa.
 */

const here = dirname(fileURLToPath(import.meta.url));
const uiSrc = resolve(here, "../../../packages/ui/src");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function extsOf(pattern: string): string[] {
  const group = /@\(([^)]+)\)/.exec(pattern)?.[1];
  if (group) return group.split("|").map((e) => `.${e}`);
  const tail = pattern.slice(pattern.lastIndexOf("."));
  return tail.includes("*") ? [] : [tail];
}

function resolvePattern(fromDir: string, pattern: string): string[] {
  const star = pattern.indexOf("*");
  const base = resolve(fromDir, star === -1 ? pattern : pattern.slice(0, star).replace(/\/$/, ""));
  let files: string[] = [];
  try {
    files = walk(base);
  } catch {
    return [];
  }
  const exts = extsOf(pattern);
  return files.filter((f) => f.includes(".stories.") && exts.some((e) => f.endsWith(e)));
}

describe("storybook config — catalogo e addon pinnati", () => {
  it("stories risolve ad almeno un modulo (solo .stories.tsx)", () => {
    const stories = (config as { stories?: unknown }).stories;
    expect(Array.isArray(stories)).toBe(true);
    const patterns = stories as string[];
    expect(patterns.length).toBeGreaterThan(0);

    const resolved = patterns.flatMap((p) => resolvePattern(here, p)).sort();
    expect(resolved.length).toBeGreaterThanOrEqual(1);
    for (const f of resolved) expect(f.endsWith(".stories.tsx")).toBe(true);
  });

  it("i glob sono quelli del file dei valori", () => {
    const root = findPdsRoot();
    const patterns = (config as { stories?: string[] }).stories ?? [];
    expect(patterns.map((p) => resolve(here, p))).toEqual(readThemeGates(root).stories.map((glob) => resolve(root, glob)));
  });

  it("glob in parità con lo smoke gate (nessuna story fuori dal gate)", () => {
    const smoke = readFileSync(join(uiSrc, "stories.smoke.test.tsx"), "utf8");
    const literals = /import\.meta\.glob\(\[([^\]]*)\]/.exec(smoke)?.[1] ?? "";
    const smokePatterns = [...literals.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);
    expect(smokePatterns.length).toBeGreaterThan(0);
    const patterns = (config as { stories?: string[] }).stories ?? [];

    // Stessi ambiti (la cartella prima del primo `*`), anche quando uno non ha ancora story.
    const scopes = (from: string, list: string[]) => list.map((p) => resolve(from, p.slice(0, p.indexOf("*")))).sort();
    expect(scopes(here, patterns)).toEqual(scopes(uiSrc, smokePatterns));

    const mainResolved = patterns.flatMap((p) => resolvePattern(here, p)).sort();
    const smokeResolved = smokePatterns.flatMap((p) => resolvePattern(uiSrc, p)).sort();
    expect(mainResolved).toEqual(smokeResolved);
  });

  it("addon a11y registrato", () => {
    const addons = (config as { addons?: unknown }).addons as unknown[];
    const names = addons.map((a) => (typeof a === "string" ? a : (a as { name?: string }).name ?? ""));
    expect(names).toContain("@storybook/addon-a11y");
    const require = createRequire(import.meta.url);
    expect(() => require.resolve("@storybook/addon-a11y")).not.toThrow();
  });
});
