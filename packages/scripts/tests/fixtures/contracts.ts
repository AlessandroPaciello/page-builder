import { defineContract, type ComponentContract, type SectionDefinition, type SectionNode } from "@app/contracts";
import { z } from "zod";

/**
 * Contratti di prova (spike 2.44): copie dei contratti che `@app/contracts`
 * aveva prima della pulizia (badge, input, i contratti della Multiselect e la
 * sezione Carousel). Vivono qui, non nei registri: i test del nucleo e del
 * server restano indipendenti dal catalogo vero, che può essere vuoto.
 *
 * I nomi coincidono con le voci di `RENDERING_AXES` (`src/core/rendering.ts`):
 * quella tabella non si inietta, quindi gli assi di rendering si provano con
 * contratti di prova omonimi.
 */

export const badge = defineContract({
  name: "badge",
  version: 1,
  axes: [
    { name: "variant", type: "option", values: ["default", "secondary", "destructive"], default: "default" },
    { name: "size", type: "option", values: ["sm", "md"], default: "md" },
  ],
  fields: {
    label: { schema: z.string(), kind: "content" },
  },
});

/** Senza assi `option`: gli stati sono rendering (`state`). */
export const input = defineContract({
  name: "input",
  version: 1,
  axes: [],
  fields: {
    placeholder: { schema: z.string(), kind: "content" },
  },
});

/** `removable` è un asse di rendering (`RENDERING_AXES.chip`). */
export const chip = defineContract({
  name: "chip",
  version: 1,
  axes: [{ name: "size", type: "option", values: ["md", "sm"], default: "md" }],
  fields: {
    label: { schema: z.string(), kind: "content" },
  },
});

/** `checked` è un asse di rendering (`RENDERING_AXES.option`). */
export const option = defineContract({
  name: "option",
  version: 1,
  axes: [],
  fields: {
    label: { schema: z.string(), kind: "content" },
  },
});

/** Nessun asse né field: `checked` è rendering (`RENDERING_AXES.checkbox`). */
export const checkbox = defineContract({
  name: "checkbox",
  version: 1,
  axes: [],
  fields: {},
});

/** `display` è un asse di rendering (`RENDERING_AXES["multiselect-trigger"]`). */
export const multiselectTrigger = defineContract({
  name: "multiselect-trigger",
  version: 1,
  axes: [{ name: "size", type: "option", values: ["md", "sm"], default: "md" }],
  fields: {
    placeholder: { schema: z.string().optional(), kind: "content" },
    selected: { schema: z.array(z.string()), kind: "content" },
  },
});

/** `content` è un asse di rendering; `search` è un asse `option`. */
export const multiselectPanel = defineContract({
  name: "multiselect-panel",
  version: 1,
  axes: [{ name: "search", type: "option", values: ["false", "true"], default: "false" }],
  fields: {
    options: { schema: z.array(z.string()), kind: "content" },
    searchPlaceholder: { schema: z.string().optional(), kind: "content" },
    emptyLabel: { schema: z.string().optional(), kind: "content" },
  },
});

/** Composizione di trigger e pannello: un blocco solo, field dei figli ripetuti. */
export const multiselect = defineContract({
  name: "multiselect",
  version: 1,
  axes: [
    { name: "size", type: "option", values: ["md", "sm"], default: "md" },
    { name: "search", type: "option", values: ["false", "true"], default: "false" },
  ],
  fields: {
    helper: { schema: z.string().optional(), kind: "content" },
    placeholder: { schema: z.string().optional(), kind: "content" },
    selected: { schema: z.array(z.string()), kind: "content" },
    options: { schema: z.array(z.string()), kind: "content" },
    searchPlaceholder: { schema: z.string().optional(), kind: "content" },
    emptyLabel: { schema: z.string().optional(), kind: "content" },
  },
});

/** Il registro di prova dei componenti (al posto di `COMPONENT_CONTRACTS`). */
export const FIXTURE_CONTRACTS: Readonly<Record<string, ComponentContract>> = {
  badge,
  input,
  chip,
  option,
  checkbox,
  "multiselect-trigger": multiselectTrigger,
  "multiselect-panel": multiselectPanel,
  multiselect,
};

const slide = (n: number): SectionNode => ({
  id: `slide-${n}`,
  component: "shop-card",
  props: {
    href: `https://shop.example.com/prodotti/${n}`,
    image: `https://images.example.com/prodotti/${n}.jpg`,
    imageAlt: `Scarpe comode, paio ${n}`,
    heading: "Scarpe comode",
    description: "Scarpe comode per ogni giorno.",
    price: "€ 49,90",
    tags: ["Novità", "Ultimi pezzi"],
    ctaLabel: "Scopri",
  },
});

/** Sezione di prova: `perView` structure enum, slot `slides` su `shop-card`, tre figli di default. */
export const carousel: SectionDefinition = {
  name: "carousel",
  version: 1,
  fields: {
    perView: { schema: z.enum(["1", "2", "3"]).default("3"), kind: "structure" },
    autoplay: { schema: z.boolean().default(false), kind: "content" },
    interval: { schema: z.number().int().min(2).max(15).default(5), kind: "content" },
    label: { schema: z.string().min(1), kind: "content" },
  },
  root: {
    id: "root",
    component: "carousel",
    props: { perView: "3", autoplay: false, interval: 5, label: "Prodotti in evidenza" },
    slot: "slides",
    children: [slide(1), slide(2), slide(3)],
  },
  slots: [{ id: "slides", allow: ["shop-card"] }],
};

/** Il registro di prova delle sezioni (al posto di `SECTION_DEFINITIONS`). */
export const FIXTURE_SECTIONS: Readonly<Record<string, SectionDefinition>> = { carousel };
