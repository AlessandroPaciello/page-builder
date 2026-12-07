// @vitest-environment node
/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { readThemeGates, ThemeGates } from "./theme-gates";

/**
 * Story 2.29, decisione 2: il tema Penpot (`packages/tokens/src/theme.css` e
 * `themes/*.css`, tutti `@generated`) deve rispettare il contrasto WCAG sulle
 * coppie di ruolo `X` / `X-foreground` (più `background`/`foreground`, la
 * coppia della pagina, che shadcn non chiama `background-foreground`). È il
 * gate di GA: un token cambiato in Penpot e riportato da `extract_theme` che
 * scende sotto soglia rende rossa la suite, senza che nessuno debba ricordarsi
 * di guardare.
 *
 * I valori non sono scritti nel test: i colori si leggono dal tema generato (i
 * riferimenti `var(--color-…)` si risolvono sul set `tailwind`), le attese e le
 * eccezioni dal file del consumatore (`pds.theme_gates`, Story 1.8).
 */

const require = createRequire(import.meta.url);
const tokensSrc = dirname(require.resolve("@penpot-ds/tokens/theme.css"));
const themeCss = readFileSync(join(tokensSrc, "theme.css"), "utf8");
const themesDir = join(tokensSrc, "themes");

/** Il pavimento WCAG 1.4.3 per il testo normale. */
const TEXT_FLOOR = 4.5;

interface Pair {
  /** Il nome del ruolo, senza il prefisso `--color-`. */
  readonly name: string;
  readonly background: string;
  readonly foreground: string;
}

/** Le variabili `--x: y;` di un CSS generato (base o variante). */
function parseVars(css: string): Map<string, string> {
  const vars = new Map<string, string>();
  for (const match of css.matchAll(/^\s*(--[\w-]+):\s*(.+);$/gm)) vars.set(match[1]!, match[2]!.trim());
  return vars;
}

/** `var(--color-neutral-950)` → il valore letterale, ricorsivamente. */
function resolveColor(vars: ReadonlyMap<string, string>, value: string, seen: readonly string[] = []): string {
  const reference = /^var\((--[\w-]+)\)$/.exec(value.trim());
  if (reference === null) return value.trim();
  const name = reference[1]!;
  if (seen.includes(name)) throw new Error(`Riferimento circolare nel tema: ${[...seen, name].join(" → ")}`);
  const target = vars.get(name);
  if (target === undefined) throw new Error(`${name} è citato ma non è dichiarato nel tema`);
  return resolveColor(vars, target, [...seen, name]);
}

/** `#rgb` / `#rrggbb` → i tre canali in [0, 1]. Un valore con alpha non è leggibile qui. */
function channels(hex: string): readonly [number, number, number] {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (match === null) {
    throw new Error(`Colore non leggibile dal test di contrasto: ${JSON.stringify(hex)} (atteso #rgb o #rrggbb)`);
  }
  const digits = match[1]!.length === 3 ? [...match[1]!].map((digit) => digit + digit).join("") : match[1]!;
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(digits.slice(index, index + 2), 16) / 255);
  return [r!, g!, b!];
}

/** Luminanza relativa WCAG 2.1. */
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** Rapporto di contrasto WCAG, da 1 a 21. */
function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Ogni `--color-X` con un `--color-X-foreground`, più la coppia della pagina `background`/`foreground` (shadcn non la chiama `background-foreground`). */
function contrastPairs(vars: ReadonlyMap<string, string>): Pair[] {
  const names = new Set([...vars.keys()].filter((name) => name.startsWith("--color-")).map((name) => name.slice("--color-".length)));
  const pairs = [...names]
    .filter((name) => names.has(`${name}-foreground`))
    .sort()
    .map((name) => ({
      name,
      background: resolveColor(vars, vars.get(`--color-${name}`)!),
      foreground: resolveColor(vars, vars.get(`--color-${name}-foreground`)!),
    }));
  if (names.has("background") && names.has("foreground")) {
    pairs.unshift({
      name: "background",
      background: resolveColor(vars, vars.get("--color-background")!),
      foreground: resolveColor(vars, vars.get("--color-foreground")!),
    });
  }
  return pairs;
}

/** Le coppie sotto il loro pavimento, già formattate per il messaggio del test. */
function contrastFailures(vars: ReadonlyMap<string, string>, floors: ThemeGates["contrast_floors"]): string[] {
  return contrastPairs(vars).flatMap((pair) => {
    const floor = floors[pair.name] ?? TEXT_FLOOR;
    const ratio = contrastRatio(pair.background, pair.foreground);
    return ratio < floor
      ? [`${pair.name}: ${pair.background} su ${pair.foreground} = ${ratio.toFixed(2)}:1, sotto ${floor}:1`]
      : [];
  });
}

/** I ruoli dichiarati di cui il tema non ha la coppia. */
function missingRoles(vars: ReadonlyMap<string, string>, roles: ThemeGates["roles"]): string[] {
  const names = new Set(contrastPairs(vars).map((pair) => pair.name));
  return roles.filter((role) => !names.has(role)).map((role) => `${role}: il tema non ha la coppia di ruolo`);
}

/** Le coppie dichiarate (testo su una superficie non sua) sotto il pavimento del testo, o con un colore assente. */
function declaredPairFailures(vars: ReadonlyMap<string, string>, pairs: ThemeGates["contrast_pairs"]): string[] {
  return pairs.flatMap(({ foreground, surfaces }) =>
    surfaces.flatMap((surface) => {
      const absent = [foreground, surface].filter((name) => !vars.has(`--color-${name}`));
      if (absent.length > 0) return absent.map((name) => `${name}: il tema non ha il colore`);
      const color = (name: string) => resolveColor(vars, vars.get(`--color-${name}`)!);
      const ratio = contrastRatio(color(surface), color(foreground));
      return ratio < TEXT_FLOOR ? [`${foreground} su ${surface}: ${ratio.toFixed(2)}:1, sotto ${TEXT_FLOOR}:1`] : [];
    }),
  );
}

/** La base con le variabili di una variante sopra: è ciò che il browser vede con `[data-<gruppo>="<nome>"]`. */
function variantVars(base: ReadonlyMap<string, string>, variantCss: string): Map<string, string> {
  return new Map([...base, ...parseVars(variantCss)]);
}

interface Variant {
  readonly entry: string;
  readonly css: string;
}

/** Le varianti dichiarate che mancano e quelle (tutte) sotto il pavimento. */
function variantFailures(base: ReadonlyMap<string, string>, variants: readonly Variant[], gates: ThemeGates): string[] {
  const found = new Set(variants.map((variant) => variant.entry));
  return [
    ...gates.theme_variants.filter((entry) => !found.has(entry)).map((entry) => `${entry}: la variante di tema non c'è`),
    ...variants.flatMap(({ entry, css }) =>
      contrastFailures(variantVars(base, css), gates.contrast_floors).map((failure) => `variante ${entry}, ${failure}`),
    ),
  ];
}

/** Il gate intero su un tema. */
function gateFailures(base: ReadonlyMap<string, string>, variants: readonly Variant[], gates: ThemeGates): string[] {
  return [
    ...missingRoles(base, gates.roles),
    ...contrastFailures(base, gates.contrast_floors),
    ...declaredPairFailures(base, gates.contrast_pairs),
    ...variantFailures(base, variants, gates),
  ];
}

const gates = readThemeGates();
const baseVars = parseVars(themeCss);
const variants: Variant[] = (existsSync(themesDir) ? readdirSync(themesDir) : [])
  .filter((entry) => entry.endsWith(".css"))
  .sort()
  .map((entry) => ({ entry, css: readFileSync(join(themesDir, entry), "utf8") }));

describe("contrasto delle coppie di ruolo del tema (Story 2.29)", () => {
  it("il tema ha le coppie di ruolo attese (il test non è vacuo)", () => {
    expect(missingRoles(baseVars, gates.roles)).toEqual([]);
  });

  it("ogni coppia X/X-foreground della base rispetta il pavimento", () => {
    expect(contrastFailures(baseVars, gates.contrast_floors)).toEqual([]);
  });

  it("le coppie dichiarate restano leggibili sulle superfici su cui sono usate", () => {
    expect(declaredPairFailures(baseVars, gates.contrast_pairs)).toEqual([]);
  });

  it("le varianti attese ci sono e ognuna rispetta il pavimento sulle coppie che cambia", () => {
    expect(variantFailures(baseVars, variants, gates)).toEqual([]);
  });
});

/** Un tema di prova che non è quello del repo: altri ruoli, altra eccezione, altra variante. */
const OTHER_THEME = parseVars(`
  --color-ink: #111111;
  --color-paper: #FFFFFF;
  --color-brand: var(--color-ink);
  --color-brand-foreground: var(--color-paper);
  --color-hint: #FFFFFF;
  --color-hint-foreground: #8A8A8A;
`);
const OTHER_VARIANT: Variant = { entry: "season-winter.css", css: '[data-season="winter"] {\n  --color-brand: #003366;\n}' };
const OTHER_GATES = ThemeGates.parse({
  roles: ["brand", "hint"],
  contrast_floors: { hint: 3 },
  contrast_pairs: [{ foreground: "ink", surfaces: ["paper"] }],
  theme_variants: ["season-winter.css"],
  font_families: [],
  stories: ["x/**/*.stories.tsx"],
});

describe("il gate di contrasto con altri valori (Story 1.8)", () => {
  it("verde: un tema diverso con il suo file di valori", () => {
    expect(gateFailures(OTHER_THEME, [OTHER_VARIANT], OTHER_GATES)).toEqual([]);
  });

  it("verde: un tema minimo, senza varianti né eccezioni", () => {
    const theme = parseVars("  --color-brand: #171717;\n  --color-brand-foreground: #FAFAFA;");
    const minimal = { ...OTHER_GATES, roles: ["brand"], contrast_floors: {}, contrast_pairs: [], theme_variants: [] };
    expect(gateFailures(theme, [], minimal)).toEqual([]);
  });

  it("rosso: un ruolo atteso assente è nominato", () => {
    const expected = { ...OTHER_GATES, roles: ["brand", "hint", "danger"] };
    expect(gateFailures(OTHER_THEME, [OTHER_VARIANT], expected)).toEqual(["danger: il tema non ha la coppia di ruolo"]);
  });

  it("rosso: una variante attesa assente è nominata", () => {
    expect(gateFailures(OTHER_THEME, [], OTHER_GATES)).toEqual(["season-winter.css: la variante di tema non c'è"]);
  });

  it("rosso: senza l'eccezione vale il pavimento del testo", () => {
    const failures = gateFailures(OTHER_THEME, [OTHER_VARIANT], { ...OTHER_GATES, contrast_floors: {} });
    expect(failures[0]).toMatch(/^hint: .* sotto 4\.5:1$/);
  });

  it("rosso: una coppia dichiarata sotto soglia o con un colore assente", () => {
    const pairs = [{ foreground: "hint-foreground", surfaces: ["paper", "card"] }];
    const failures = declaredPairFailures(OTHER_THEME, pairs);
    expect(failures).toHaveLength(2);
    expect(failures[0]).toMatch(/^hint-foreground su paper: .* sotto 4\.5:1$/);
    expect(failures[1]).toBe("card: il tema non ha il colore");
  });

  it("rosso: una variante che abbassa una coppia della base", () => {
    const broken = { entry: "season-winter.css", css: "  --color-brand: #EEEEEE;" };
    const failures = gateFailures(OTHER_THEME, [broken], OTHER_GATES);
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatch(/^variante season-winter\.css, brand: /);
  });

  it("rosso: una coppia sotto soglia non passa il gate", () => {
    const broken = new Map([
      ["--color-primary", "#8A8A8A"],
      ["--color-primary-foreground", "#9A9A9A"],
    ]);
    const failures = contrastFailures(broken, {});
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatch(/^primary: .* sotto 4\.5:1$/);
    expect(contrastRatio("#8A8A8A", "#9A9A9A")).toBeLessThan(TEXT_FLOOR);
  });

  it("verde: la stessa coppia sopra soglia passa", () => {
    const fixed = new Map([
      ["--color-primary", "#171717"],
      ["--color-primary-foreground", "#FAFAFA"],
    ]);
    expect(contrastFailures(fixed, {})).toEqual([]);
    expect(contrastRatio("#171717", "#FAFAFA")).toBeGreaterThanOrEqual(TEXT_FLOOR);
  });
});
