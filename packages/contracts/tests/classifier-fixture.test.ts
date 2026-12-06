import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

/**
 * `classifyField` legge `COMPONENT_CONTRACTS` e `SECTION_DEFINITIONS` senza un
 * parametro da iniettare: con il catalogo vuoto (spike 2.44) i casi
 * structure/content si provano sostituendo il modulo del registry, solo in
 * questo file. I contratti di prova si costruiscono dentro la factory perché
 * `vi.mock` è sollevato in testa al file.
 */
vi.mock("../src/registry", async () => {
  const { defineContract } = await import("../src/contract");
  const badge = defineContract({
    name: "badge",
    version: 1,
    axes: [
      { name: "variant", type: "option", values: ["default", "secondary"], default: "default" },
      { name: "size", type: "option", values: ["sm", "md"], default: "md" },
    ],
    fields: { label: { schema: z.string(), kind: "content" } },
  });
  const accordion = {
    name: "accordion",
    version: 1,
    fields: { type: { schema: z.enum(["single", "multiple"]).default("single"), kind: "structure" } },
    root: { id: "root", component: "accordion", props: {}, slot: "items", children: [] },
    slots: [{ id: "items", allow: ["badge"] }],
  };
  return { COMPONENT_CONTRACTS: { badge }, SECTION_DEFINITIONS: { accordion } };
});

const { classifyField } = await import("../src/classifier");

describe("classifyField con contratti di prova", () => {
  it("asse option → structure, field content → content", () => {
    expect(classifyField("badge", "variant")).toBe("structure");
    expect(classifyField("badge", "size")).toBe("structure");
    expect(classifyField("badge", "label")).toBe("content");
  });

  it("field structure di una sezione → structure", () => {
    expect(classifyField("accordion", "type")).toBe("structure");
  });

  it("fail-safe sulle chiavi ignote e ereditate", () => {
    expect(classifyField("badge", "ignoto")).toBe("content");
    expect(classifyField("badge", "toString")).toBe("content");
    expect(classifyField("accordion", "__proto__")).toBe("content");
  });
});
