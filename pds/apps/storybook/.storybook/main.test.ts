import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { findPdsRoot, readThemeGates } from "../../../packages/ui/src/styles/theme-gates.ts";
import config from "./main";

/**
 * Pin della configurazione Storybook (Story 2.11, review Loop 2):
 * - i glob `stories` devono risolvere ad almeno una story, altrimenti la build
 *   esce 0 con zero story e nessun test lo segnala;
 * - l'addon a11y deve restare registrato (criterio "pannello a11y attivo");
 * - i glob vengono dal file di `pds.theme_gates` (Story 1.8);
 * - ogni glob ha il suo smoke gate (`stories.smoke.test.tsx` accanto alla
 *   cartella delle story) con gli stessi ambiti, altrimenti story navigabili
 *   restano senza gate o viceversa.
 */

const here = dirname(fileURLToPath(import.meta.url));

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

  it("glob in parità con gli smoke gate (nessuna story fuori da un gate)", () => {
    const patterns = (config as { stories?: string[] }).stories ?? [];
    expect(patterns.length).toBeGreaterThan(0);
    // La cartella prima del primo `*`: l'ambito di un glob, anche quando non ha ancora story.
    const scopeOf = (from: string, pattern: string) => resolve(from, pattern.slice(0, pattern.indexOf("*")));
    const scopes = patterns.map((p) => scopeOf(here, p));

    for (const [index, pattern] of patterns.entries()) {
      const scope = scopes[index]!;
      // Lo smoke di `<pacchetto>/src/<ambito>/` è `<pacchetto>/src/stories.smoke.test.tsx`.
      const src = dirname(scope);
      const smoke = readFileSync(join(src, "stories.smoke.test.tsx"), "utf8");
      const literals = /import\.meta\.glob\(\[([^\]]*)\]/.exec(smoke)?.[1] ?? "";
      const smokePatterns = [...literals.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);
      expect(smokePatterns.length, src).toBeGreaterThan(0);
      // Ogni ambito dello smoke è un ambito di Storybook, e questo glob ha il suo.
      for (const smokePattern of smokePatterns) expect(scopes).toContain(scopeOf(src, smokePattern));
      const own = smokePatterns.filter((p) => scopeOf(src, p) === scope);
      expect(own.length, `${pattern}: nessun glob nello smoke di ${src}`).toBeGreaterThan(0);
      expect(resolvePattern(here, pattern).sort()).toEqual(own.flatMap((p) => resolvePattern(src, p)).sort());
    }
  });

  it("il CSS di anteprima è lo stylesheet del file dei valori", async () => {
    const root = findPdsRoot();
    const viteConfig = await config.viteFinal!({}, {} as never);
    const alias = (viteConfig.resolve?.alias as { find: RegExp; replacement: string }[]).find(({ find }) => find.test("@pds/stylesheet.css"));
    expect(alias?.replacement).toBe(join(root, readThemeGates(root).stylesheet));
    expect(viteConfig.resolve?.dedupe).toEqual(expect.arrayContaining(["react", "react-dom"]));
  });

  it("addon a11y registrato", () => {
    const addons = (config as { addons?: unknown }).addons as unknown[];
    const names = addons.map((a) => (typeof a === "string" ? a : (a as { name?: string }).name ?? ""));
    expect(names).toContain("@storybook/addon-a11y");
    const require = createRequire(import.meta.url);
    expect(() => require.resolve("@storybook/addon-a11y")).not.toThrow();
  });
});
