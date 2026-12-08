import {
  badge,
  checkbox,
  chip,
  COMPONENT_CONTRACTS,
  defineContract,
  input,
  multiselect,
  multiselectPanel,
  RENDERING_AXES,
  SECTION_DEFINITIONS,
  type ComponentContract,
} from "./contracts/src";
import { z } from "zod";

import type { Cella, Lettura, LetturaLayer, Scale, ThemeCatalog, TokenType, VariantCellsReading } from "../../src/core";

/**
 * Letture scritte a mano per i test del nucleo (Story 2.22, livello 1): Badge
 * (contratto di `./contracts`, il pacchetto di prova) e ShopCard⊃Badge (contratto di prova,
 * scritto qui: la ShopCard vera nasce nella Story 2.40, e questi test restano
 * indipendenti dalla sua forma). Dalla Story 2.28 anche Multiselect, col
 * contratto vero: l'asse di rendering `open` sta nel registro
 * `RENDERING_AXES` del pacchetto di prova, non nel contratto.
 */

export const shopCard = defineContract({
  name: "shop-card",
  version: 1,
  axes: [{ name: "promo", type: "option", values: ["none", "offer"], default: "none" }],
  fields: {
    price: { schema: z.string(), kind: "content" },
    heading: { schema: z.string(), kind: "content" },
    note: { schema: z.string().optional(), kind: "content" },
  },
});

export const CONTRACTS: Readonly<Record<string, ComponentContract>> = { badge, multiselect, "shop-card": shopCard };

/** I contratti dei componenti di `group_variants`: la matrice viene dal contratto. */
export const GROUP_CONTRACTS: Readonly<Record<string, ComponentContract>> = {
  ...CONTRACTS,
  chip,
  checkbox,
  input,
  "multiselect-panel": multiselectPanel,
};

/** I registri veri del progetto, come li dà il pacchetto dei contratti. */
export const REAL_REGISTRIES = { contracts: COMPONENT_CONTRACTS, sections: SECTION_DEFINITIONS, renderingAxes: RENDERING_AXES };

/** I registri dei test: i contratti di prova, con sezioni e assi di rendering veri. */
export const REGISTRIES = { ...REAL_REGISTRIES, contracts: CONTRACTS };

export const SCALE: Scale = [
  { suffix: "1", px: 4 },
  { suffix: "2", px: 8 },
  { suffix: "3", px: 12 },
  { suffix: "4", px: 16 },
];

/** I token usati dalle fixture; la spaziatura dà la stessa scala di `SCALE`. */
export const FIXTURE_CATALOG: ThemeCatalog = {
  themes: [],
  sets: [
    {
      name: "test",
      tokens: [
        ...["primary", "primary-foreground", "secondary", "destructive", "accent", "muted"].map((name) => ({ name, type: "color" as const, value: "#112233" })),
        ...SCALE.map((step) => ({ name: `spacing.${step.suffix}`, type: "spacing" as const, value: String(step.px) })),
        { name: "text.xs", type: "fontSizes" as const, value: "12" },
        { name: "text.sm", type: "fontSizes" as const, value: "14" },
      ],
    },
  ],
};

const TOKEN_TYPES: Readonly<Record<string, TokenType>> = {
  primary: "color",
  "primary-foreground": "color",
  secondary: "color",
  destructive: "color",
  accent: "color",
  muted: "color",
  "spacing.1": "spacing",
  "spacing.2": "spacing",
  "spacing.3": "spacing",
  "text.xs": "fontSizes",
  "text.sm": "fontSizes",
};

export const tokenTypeOf = (name: string): TokenType | undefined => TOKEN_TYPES[name];

export function layer(partial: Partial<LetturaLayer> & { name: string }): LetturaLayer {
  return { kind: "rect", tokens: {}, style: {}, children: [], ...partial };
}

export const VARIANTS = ["default", "secondary", "destructive"] as const;
export const SIZES = ["sm", "md"] as const;

const FILL: Readonly<Record<string, string>> = { default: "primary", secondary: "secondary", destructive: "destructive" };
const PADDING: Readonly<Record<string, string>> = { sm: "spacing.2", md: "spacing.3" };

/** La radice di una cella di Badge: colore dalla variante, padding dalla taglia, un testo `label`. */
export function badgeRoot(variant: string, size: string, children?: LetturaLayer[]): LetturaLayer {
  return layer({
    name: "Badge",
    kind: "board",
    tokens: { fill: FILL[variant]!, paddingLeft: PADDING[size]! },
    style: { layoutDir: "row" },
    children: children ?? [
      layer({ name: "Testo", kind: "text", pluginData: { part: "label" }, tokens: { fill: "primary-foreground", fontSize: size === "sm" ? "text.xs" : "text.sm" }, style: {} }),
    ],
  });
}

/** Badge con le sei celle complete; `children` sostituisce i figli della radice in ogni cella. */
export function badgeLettura(children?: () => LetturaLayer[]): Lettura {
  const cells: Cella[] = [];
  for (const variant of VARIANTS) for (const size of SIZES) cells.push({ variant: { variant, size }, root: badgeRoot(variant, size, children?.()) });
  return { component: "Badge", pluginData: { contract: "badge@1" }, cells };
}

/** Il layer dell'istanza di Badge dentro ShopCard. */
export function badgeInstance(variant: Record<string, string> = { variant: "destructive" }, overrides: string[] = []): LetturaLayer {
  return layer({
    name: "Action",
    kind: "board",
    pluginData: { part: "action" },
    style: { sizingH: "auto" },
    instance: { component: "Badge", variant, overrides },
    // I figli di un'istanza non si visitano: un layer senza chiave qui non dà domande.
    children: [layer({ name: "Senza chiave", kind: "text" })],
  });
}

/** ShopCard⊃Badge: un titolo, un prezzo e l'istanza `action`. */
export function shopCardLettura(instance: (promo: string) => LetturaLayer = () => badgeInstance()): Lettura {
  return {
    component: "ShopCard",
    pluginData: { contract: "shop-card" },
    cells: (["none", "offer"] as const).map((promo) => ({
      variant: { promo },
      root: layer({
        name: "Shop Card",
        kind: "board",
        tokens: { fill: promo === "offer" ? "accent" : "muted" },
        style: { layoutDir: "column" },
        children: [
          layer({ name: "Heading", kind: "text", pluginData: { part: "heading", element: "h3" }, tokens: { fontSize: "text.sm" } }),
          layer({ name: "Price", kind: "text", pluginData: { part: "price" }, tokens: { fontSize: "text.xs" } }),
          instance(promo),
        ],
      }),
    })),
  };
}

/**
 * Multiselect: un asse `option` (`size`), l'asse di rendering `open` e lo stato.
 * Il colore della radice cambia con `open` e con `state`: la cella di partenza
 * (`open=false, state=default`) deve ricevere le classi prefissate
 * (`data-[open=true]:bg-accent`, `hover:bg-secondary`, …).
 */
export function multiselectLettura(): Lettura {
  const fills: Readonly<Record<string, string>> = {
    "false|default": "primary",
    "true|default": "accent",
    "false|hover": "secondary",
    "true|hover": "destructive",
  };
  const cells: Cella[] = (["false", "true"] as const).flatMap((open) =>
    (["default", "hover"] as const).map((state) => ({
      variant: { open, state, size: "md" },
      root: layer({
        name: "Multiselect",
        kind: "board",
        tokens: { fill: fills[`${open}|${state}`]! },
        style: { layoutDir: "column" },
        children: [layer({ name: "Testo", kind: "text", pluginData: { part: "label" }, tokens: { fontSize: "text.sm" } })],
      }),
    })),
  );
  return { component: "Multiselect", pluginData: { contract: "multiselect@1" }, cells };
}

/** Una cella sciolta di Penpot: il board e il suo nome `Component / Axis=Value`. */
export function variantCell(name: string, id: string = name): { id: string; name: string } {
  return { id, name };
}

/** Le quattro celle della Chip: `size` × `removable`, nomi completi. */
export const CHIP_CELLS = [
  variantCell("Chip / size=md, removable=false", "chip-md-false"),
  variantCell("Chip / size=md, removable=true", "chip-md-true"),
  variantCell("Chip / size=sm, removable=false", "chip-sm-false"),
  variantCell("Chip / size=sm, removable=true", "chip-sm-true"),
];

/** Le tre celle della Checkbox: solo l'asse di rendering `checked`. */
export const CHECKBOX_CELLS = [
  variantCell("Checkbox / checked=false", "checkbox-false"),
  variantCell("Checkbox / checked=true", "checkbox-true"),
  variantCell("Checkbox / checked=indeterminate", "checkbox-indeterminate"),
];

/** Una lettura di `group_variants` per il componente `component`. */
export function variantReading(component: string, boards: { id: string; name: string }[], extra: Partial<VariantCellsReading> = {}): VariantCellsReading {
  return { component, boards, available: boards.map((board) => board.name), ...extra };
}
