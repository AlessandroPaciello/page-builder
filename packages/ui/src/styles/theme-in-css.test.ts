// @vitest-environment node
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/postcss";
import { preprocessCSS, resolveConfig } from "vite";
import { describe, expect, it } from "vitest";

/**
 * Il CSS di page-builder compilato con la pipeline di Vite (quella di
 * Storybook): il tema del design system arriva attraverso `globals.css`, le
 * classi dei sorgenti di `apps/` e di `editor/` ci sono, e `editor/` non cita
 * variabili che il tema non dichiara (Story 2.17).
 */

const stylesDir = dirname(fileURLToPath(import.meta.url));
const editorDir = join(stylesDir, "..", "editor");
const globalsPath = join(stylesDir, "globals.css");
const themeCss = readFileSync(createRequire(import.meta.url).resolve("@penpot-ds/tokens/theme.css"), "utf8");

async function compileWithVite(): Promise<string> {
  // `base` sulla cartella degli stili: il rilevamento automatico di Tailwind non
  // vede i sorgenti, quindi contano solo i `@source`.
  // `never`: il plugin e Vite vedono due copie dei tipi di postcss.
  const postcss = { plugins: [tailwindcss({ base: stylesDir }) as never] };
  const config = await resolveConfig({ root: stylesDir, configFile: false, logLevel: "silent", css: { postcss } }, "build");
  const css = `${readFileSync(globalsPath, "utf8")}\n@source inline("bg-primary rounded-lg font-sans");\n`;
  return (await preprocessCSS(css, globalsPath, config)).code;
}

function themeValue(name: string): string {
  const match = themeCss.match(new RegExp(`(?:^|[\\s;{])${name}\\s*:\\s*([^;]+);`));
  if (!match) throw new Error(`${name} non è in theme.css`);
  return match[1]!.trim();
}

function declares(css: string, name: string, value: string): boolean {
  const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
  return new RegExp(`(?<![\\w-])${name}\\s*:\\s*${escapedValue}\\s*[;}]`).test(css);
}

describe("CSS di page-builder compilato da Vite", () => {
  it("il tema del design system vince: colore, raggio e font hanno i valori di theme.css", async () => {
    const css = await compileWithVite();
    expect(css).toMatch(/\.bg-primary\s*\{[^}]*background-color:\s*var\(--color-primary\)/);
    for (const name of ["--color-primary", "--radius-lg", "--font-sans"]) {
      expect(declares(css, name, themeValue(name)), `${name}: ${themeValue(name)}`).toBe(true);
    }
    expect(css).not.toMatch(/(?<![\w-])--primary\s*:/);
    expect(css).not.toMatch(/(?<![\w-])--radius\s*:/);
    expect(css).not.toMatch(/geist/i);
    expect(css).not.toMatch(/next\/font/i);
  }, 60_000);

  it("i default di focus e disabled del design system ci sono", async () => {
    const css = await compileWithVite();
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-ring\)/);
    expect(css).toMatch(/\[data-disabled\][^{}]*\{[^}]*opacity:\s*var\(--opacity-disabled\)/);
  }, 60_000);

  it("le classi dei sorgenti di editor/ e di apps/web sono nel CSS", async () => {
    const css = await compileWithVite();
    // Una utility scritta solo in `editor/` e una solo in `apps/web`: senza i `@source` mancano.
    expect(css).toContain(".min-w-32");
    expect(css).toContain(".max-w-3xl");
  }, 60_000);

  it("ogni variabile del tema citata nei sorgenti di editor/ è dichiarata nel CSS compilato", async () => {
    const css = await compileWithVite();
    const names = new Set<string>();
    for (const entry of readdirSync(editorDir).filter((name) => name.endsWith(".tsx"))) {
      const source = readFileSync(join(editorDir, entry), "utf8");
      for (const match of source.matchAll(/var\((--(?:color|radius|font)-[\w-]+)/g)) names.add(match[1]!);
    }
    expect(names.size).toBeGreaterThan(0);
    const missing = [...names].filter((name) => !new RegExp(`(?<![\\w-])${name}\\s*:`).test(css));
    expect(missing).toEqual([]);
  }, 60_000);
});
