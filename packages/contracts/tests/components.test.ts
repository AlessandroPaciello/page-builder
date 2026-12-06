import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { contractId, defineContract, propsSchema, type ComponentContract } from "../src/contract";
import { COMPONENT_CONTRACTS } from "../src/registry";

/**
 * Test dei contratti dei componenti e del registry. Il catalogo parte vuoto
 * (spike 2.44): ogni contratto nuovo aggiunge qui il suo `describe`
 * (`pds-design`, `references/contract-rules.md`).
 */

describe("registry e contractId", () => {
  it("ogni file in src/components/ è nel registry con chiave = nome, e il registry non ha altro", async () => {
    const dir = resolve(import.meta.dirname, "../src/components");
    // La cartella può non esistere: git non tiene le cartelle vuote e il catalogo può essere vuoto.
    const files = existsSync(dir)
      ? readdirSync(dir)
          .filter((entry) => entry.endsWith(".ts"))
          .sort()
      : [];
    const registered = COMPONENT_CONTRACTS as Readonly<Record<string, ComponentContract>>;
    for (const file of files) {
      const name = file.replace(/\.ts$/, "");
      const module = (await import(/* @vite-ignore */ pathToFileURL(resolve(dir, file)).href)) as Record<string, unknown>;
      const exported = Object.values(module).filter(
        (value): value is ComponentContract =>
          typeof value === "object" && value !== null && "name" in value && "axes" in value,
      );
      expect(exported, `src/components/${file}: nessun contratto esportato`).toHaveLength(1);
      expect(exported[0]!.name, `src/components/${file}: il nome del contratto ≠ nome del file`).toBe(name);
      expect(registered[name], `src/components/${file}: il contratto "${name}" non è nel registry`).toBe(exported[0]);
    }
    // Ordino i nomi senza estensione: con l'estensione `a-b.ts` precede `a.ts` (`-` < `.`).
    expect(Object.keys(COMPONENT_CONTRACTS).sort()).toEqual(files.map((file) => file.replace(/\.ts$/, "")).sort());
    for (const [name, contract] of Object.entries(registered)) expect(contract.name).toBe(name);
  });

  it("produce il formato nome@versione del plugin data Penpot (contratto di prova)", () => {
    const prova = defineContract({
      name: "status-prova",
      version: 2,
      axes: [{ name: "tone", type: "option", values: ["neutral", "info"], default: "neutral" }],
      fields: { label: { schema: z.string(), kind: "content" } },
    });
    expect(contractId(prova)).toBe("status-prova@2");
    expect(propsSchema(prova).parse({ label: "x" })).toEqual({ tone: "neutral", label: "x" });
  });
});
