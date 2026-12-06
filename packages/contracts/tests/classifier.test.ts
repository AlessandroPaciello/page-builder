import { describe, expect, it } from "vitest";

import { classifyField } from "../src/classifier";
import type { ComponentContract } from "../src/contract";
import { COMPONENT_CONTRACTS as COMPONENTS, SECTION_DEFINITIONS as SECTIONS } from "../src/registry";
import type { SectionDefinition } from "../src/section";

// Tipo largo: con il catalogo vuoto il tipo letterale dei registri è `{}`.
const COMPONENT_CONTRACTS: Readonly<Record<string, ComponentContract>> = COMPONENTS;
const SECTION_DEFINITIONS: Readonly<Record<string, SectionDefinition>> = SECTIONS;

const KINDS = ["structure", "content"];

describe("classifyField", () => {
  it("classifica ogni prop di ogni contratto (iterazione sul registry)", () => {
    for (const contract of Object.values(COMPONENT_CONTRACTS)) {
      for (const axis of contract.axes) {
        if (axis.type === "option") expect(classifyField(contract.name, axis.name)).toBe("structure");
      }
      for (const [name, field] of Object.entries(contract.fields)) {
        expect(KINDS).toContain(field.kind);
        expect(classifyField(contract.name, name)).toBe(field.kind);
      }
    }
  });

  it("classifica ogni field di ogni sezione (iterazione sul registry)", () => {
    for (const section of Object.values(SECTION_DEFINITIONS)) {
      for (const [name, field] of Object.entries(section.fields)) {
        expect(KINDS).toContain(field.kind);
        expect(classifyField(section.name, name)).toBe(field.kind);
      }
    }
  });

  // I casi structure/content con contratti e sezioni di prova sono in
  // `classifier-fixture.test.ts`: `classifyField` legge i registri senza un
  // parametro, e il registry vero può essere vuoto (spike 2.44).

  it("fail-safe: campo ignoto, componente ignoto e asse non-option → content", () => {
    expect(classifyField("badge", "ignoto")).toBe("content");
    expect(classifyField("badge", "id")).toBe("content");
    expect(classifyField("carousel", "variant")).toBe("content");
    expect(classifyField("input", "state")).toBe("content");
    expect(classifyField("accordion-item", "state")).toBe("content");
  });

  it("fail-safe anche sulle chiavi ereditate da Object.prototype", () => {
    expect(classifyField("constructor", "variant")).toBe("content");
    expect(classifyField("badge", "toString")).toBe("content");
    expect(classifyField("accordion", "__proto__")).toBe("content");
  });
});
