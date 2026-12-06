import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineContract } from "../src/contract";
import { SECTION_DEFINITIONS } from "../src/registry";
import { type SectionDefinition, type SectionNode, SectionDefinitionSchema, validateSectionDefinition } from "../src/section";

/**
 * Contratti e sezione di prova (spike 2.44): il registry vero può essere vuoto,
 * quindi `validateSectionDefinition` riceve qui il suo registro dei contratti.
 */
const badge = defineContract({
  name: "badge",
  version: 1,
  axes: [{ name: "variant", type: "option", values: ["default", "secondary"], default: "default" }],
  fields: { label: { schema: z.string(), kind: "content" } },
});

const input = defineContract({
  name: "input",
  version: 1,
  axes: [],
  fields: { placeholder: { schema: z.string(), kind: "content" } },
});

const accordionItem = defineContract({
  name: "accordion-item",
  version: 1,
  axes: [],
  fields: {
    label: { schema: z.string(), kind: "content" },
    body: { schema: z.string(), kind: "content" },
  },
});

const CONTRACTS = { badge, input, "accordion-item": accordionItem };

/** Sezione di prova con un field structure enum e uno slot aperto, senza `max`. */
const accordion: SectionDefinition = {
  name: "accordion",
  version: 1,
  fields: {
    type: { schema: z.enum(["single", "multiple"]).default("single"), kind: "structure" },
  },
  root: {
    id: "root",
    component: "accordion",
    props: { type: "single" },
    slot: "items",
    children: [
      { id: "item-1", component: "accordion-item", props: { label: "Titolo della voce", body: "Testo della voce." } },
      { id: "item-2", component: "accordion-item", props: { label: "Titolo della voce", body: "Testo della voce." } },
    ],
  },
  slots: [{ id: "items", allow: ["accordion-item"] }],
};

/** Sezione di test con `max: 1`. */
function demoList(overrides: Partial<SectionDefinition> = {}): SectionDefinition {
  return {
    name: "demo-list",
    version: 1,
    fields: { dense: { schema: z.boolean().default(false), kind: "structure" } },
    root: {
      id: "root",
      component: "demo-list",
      props: {},
      slot: "items",
      children: [{ id: "b1", component: "badge", props: { label: "Uno" } }],
    },
    slots: [{ id: "items", allow: ["badge"], max: 1 }],
    ...overrides,
  };
}

function errorsOf(def: unknown): string[] {
  const result = validateSectionDefinition(def, CONTRACTS);
  if (result.valid) throw new Error("attesa una definizione non valida");
  return result.errors;
}

describe("registry delle sezioni", () => {
  it("elenca le sezioni (elenco scritto a mano: una sezione nuova si aggiunge qui)", () => {
    expect(SECTION_DEFINITIONS).toEqual({});
  });

  it("ogni sezione del registry è valida (iterazione, come il classifier)", () => {
    for (const section of Object.values(SECTION_DEFINITIONS) as SectionDefinition[]) {
      expect(validateSectionDefinition(section), `sezione "${section.name}"`).toEqual({ valid: true });
    }
  });
});

describe("sezione di prova (accordion)", () => {
  it("è una definizione di sezione valida", () => {
    expect(validateSectionDefinition(accordion, CONTRACTS)).toEqual({ valid: true });
    expect(SectionDefinitionSchema.safeParse(accordion).success).toBe(true);
  });

  it("con il registry vero (vuoto) il figlio accordion-item è un componente ignoto", () => {
    const result = validateSectionDefinition(accordion);
    expect(result.valid).toBe(false);
  });
});

describe("validateSectionDefinition", () => {
  it("accetta la sezione di test", () => {
    expect(validateSectionDefinition(demoList(), CONTRACTS)).toEqual({ valid: true });
  });

  it("rifiuta una forma non valida senza lanciare", () => {
    expect(errorsOf({ name: "Demo", version: 0 }).join("\n")).toMatch(/name|version/);
  });

  it("nomina il componente ignoto", () => {
    const def = demoList();
    def.root.children = [{ id: "c1", component: "carousel", props: {} }];
    def.slots = [{ id: "items", allow: ["badge"] }];
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*nodo "c1".*componente "carousel"/);
  });

  it("nomina le props non valide di un nodo", () => {
    const errors = errorsOf({
      ...accordion,
      root: { ...accordion.root, children: [{ id: "i1", component: "accordion-item", props: { body: "x" } }] },
    });
    expect(errors.join("\n")).toMatch(/accordion.*nodo "i1".*label/);
  });

  it("nomina le props non valide del nodo sezione", () => {
    const errors = errorsOf({ ...accordion, root: { ...accordion.root, props: { type: "tutti" } } });
    expect(errors.join("\n")).toMatch(/accordion.*nodo "root".*type/);
  });

  it("nomina l'id di nodo duplicato", () => {
    const def = demoList({ slots: [{ id: "items", allow: ["badge"] }] });
    def.root.children = [
      { id: "b1", component: "badge", props: { label: "Uno" } },
      { id: "b1", component: "badge", props: { label: "Due" } },
    ];
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*id di nodo "b1" duplicato/);
  });

  it("nomina l'id di slot duplicato", () => {
    const def = demoList({ slots: [{ id: "items", allow: ["badge"] }, { id: "items", allow: ["input"] }] });
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*slot "items" duplicato/);
  });

  it("nomina un allow verso un contratto inesistente", () => {
    const def = demoList({ slots: [{ id: "items", allow: ["badge", "tooltip"] }] });
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*slot "items".*allow.*"tooltip"/);
  });

  it("nomina il figlio fuori allow", () => {
    const def = demoList();
    def.root.children = [{ id: "i1", component: "input", props: { placeholder: "x" } }];
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*nodo "i1".*"input".*non è in allow.*slot "items"/);
  });

  it("nomina i figli oltre max", () => {
    const def = demoList();
    def.root.children = [
      { id: "b1", component: "badge", props: { label: "Uno" } },
      { id: "b2", component: "badge", props: { label: "Due" } },
    ];
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*slot "items".*2 figli.*max 1/);
  });

  it("nomina lo slot che punta a uno SlotDef inesistente", () => {
    const def = demoList();
    def.root.slot = "elementi";
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*nodo "root".*slot "elementi".*non dichiarato/);
  });

  it("nomina i figli di un nodo senza slot", () => {
    const def = demoList();
    def.root.children = [
      { id: "b1", component: "badge", props: { label: "Uno" }, children: [{ id: "b2", component: "badge", props: {} }] },
    ];
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*nodo "b1".*figli.*senza slot/);
  });

  it("richiede che il nodo sezione porti il nome della sezione", () => {
    const def = demoList();
    def.root.component = "badge";
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*nodo "root".*"demo-list"/);
  });

  it("rifiuta una sezione con il nome di un contratto di componente", () => {
    const def = demoList({ name: "badge" });
    def.root.component = "badge";
    expect(errorsOf(def).join("\n")).toMatch(/badge.*collide.*contratto/);
  });

  it("rifiuta una chiave sconosciuta o con typo nelle definizioni (strict)", () => {
    // Oggetto non tipizzato: il typo arriva a validateSectionDefinition come
    // dati (es. da un JSON), dove il controllo meccanico è lo schema strict.
    const def = { ...demoList(), slots: [{ id: "items", allow: ["badge"], maxx: 1 }] };
    expect(errorsOf(def).join("\n")).toMatch(/demo-list.*maxx|demo-list.*Unrecognized key|demo-list.*riconosciut/i);
  });

  it("non lancia su un albero patologicamente annidato: segnala la profondità", () => {
    let node: SectionNode = { id: "foglia", component: "badge", props: { label: "x" } };
    for (let i = 0; i < 150; i++) {
      node = { id: `n-${i}`, component: "badge", props: { label: "x" }, children: [node] };
    }
    const def = demoList();
    def.root.children = [node];
    def.slots = [{ id: "items", allow: ["badge"] }];
    const errors = errorsOf(def);
    expect(errors.join("\n")).toMatch(/più profondo di 100 livelli/);
  });
});
