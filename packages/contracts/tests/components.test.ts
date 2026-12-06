import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { contractId, defineContract, propsSchema, type ComponentContract } from "../src/contract";
import { badge } from "../src/components/badge";
import { button } from "../src/components/button";
import { linkedCard } from "../src/components/linked-card";
import { statusPill } from "../src/components/status-pill";
import { ticketCard } from "../src/components/ticket-card";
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

describe("status-pill@1 (spike 2.44, dalle celle disegnate)", () => {
  it("ha l'asse option status a sette valori, default backlog, e il field content label", () => {
    expect(statusPill.name).toBe("status-pill");
    expect(statusPill.version).toBe(1);
    expect(statusPill.axes).toEqual([
      {
        name: "status",
        type: "option",
        values: ["backlog", "ready", "in-progress", "review", "done", "blocked", "dropped"],
        default: "backlog",
      },
    ]);
    expect(Object.keys(statusPill.fields)).toEqual(["label"]);
    expect(statusPill.fields.label.kind).toBe("content");
    expect(contractId(statusPill)).toBe("status-pill@1");
  });

  it("valida le props: status fuori elenco rifiutato, default backlog, label obbligatoria", () => {
    const schema = propsSchema(statusPill);
    expect(schema.parse({ label: "x" })).toEqual({ status: "backlog", label: "x" });
    expect(schema.parse({ status: "in-progress", label: "in corso" })).toEqual({ status: "in-progress", label: "in corso" });
    expect(schema.safeParse({ status: "doing", label: "x" }).success).toBe(false);
    expect(schema.safeParse({ status: "done" }).success).toBe(false);
  });
});

describe("badge@1 (spike 2.44, una cella)", () => {
  it("nessun asse, il field content label obbligatorio", () => {
    expect(contractId(badge)).toBe("badge@1");
    expect(badge.axes).toEqual([]);
    expect(Object.keys(badge.fields)).toEqual(["label"]);
    expect(badge.fields.label.kind).toBe("content");
    expect(propsSchema(badge).safeParse({}).success).toBe(false);
    expect(propsSchema(badge).parse({ label: "#42" })).toEqual({ label: "#42" });
  });
});

describe("button@1 (spike 2.44, una cella)", () => {
  it("nessun asse, label obbligatoria, href facoltativo e anche relativo", () => {
    expect(contractId(button)).toBe("button@1");
    expect(button.axes).toEqual([]);
    expect(Object.keys(button.fields)).toEqual(["label", "href"]);
    const schema = propsSchema(button);
    expect(schema.parse({ label: "Apri" })).toEqual({ label: "Apri" });
    expect(schema.parse({ label: "Apri", href: "/ticket/3.4" })).toEqual({ label: "Apri", href: "/ticket/3.4" });
    expect(schema.safeParse({ href: "/x" }).success).toBe(false);
  });
});

describe("ticket-card@1 (spike 2.44, composizione)", () => {
  it("nessun asse; i field dei figli ripetuti, note facoltativo", () => {
    expect(contractId(ticketCard)).toBe("ticket-card@1");
    expect(ticketCard.axes).toEqual([]);
    expect(Object.keys(ticketCard.fields)).toEqual(["ticketId", "issue", "heading", "status", "statusLabel", "tags", "note"]);
    const schema = propsSchema(ticketCard);
    const base = { ticketId: "3.4", issue: "#42", heading: "Pannello", status: "in-progress", statusLabel: "in corso", tags: [] };
    expect(schema.parse(base)).toEqual(base);
    expect(schema.safeParse({ ...base, status: "doing" }).success).toBe(false);
    expect(schema.safeParse({ ...base, tags: undefined }).success).toBe(false);
  });

  it("status ripete esattamente i valori dell'asse di status-pill", () => {
    expect(ticketCard.fields.status.schema.options).toEqual(statusPill.axes[0]!.values);
  });
});

describe("linked-card@1 (spike 2.44, asse linked)", () => {
  it("asse linked true/false default true; i field delle due celle", () => {
    expect(contractId(linkedCard)).toBe("linked-card@1");
    expect(linkedCard.axes).toEqual([{ name: "linked", type: "option", values: ["true", "false"], default: "true" }]);
    expect(Object.keys(linkedCard.fields)).toEqual([
      "caption", "position", "status", "statusLabel", "blocked", "blockedLabel", "message", "actionLabel", "actionHref",
    ]);
  });

  it("valida le due forme: collegata e senza ticket", () => {
    const schema = propsSchema(linkedCard);
    expect(schema.parse({ caption: "COLLEGATA A", message: "Nessun ticket", actionLabel: "Vai", linked: "false" })).toEqual({
      caption: "COLLEGATA A", message: "Nessun ticket", actionLabel: "Vai", linked: "false", blocked: false,
    });
    const linked = schema.parse({ caption: "C", position: "Epic 3 › Story 3.4", status: "in-progress", statusLabel: "in corso", blocked: true, blockedLabel: "bloccato", actionLabel: "Apri", actionHref: "/ticket/3.4" });
    expect(linked.linked).toBe("true");
    expect(schema.safeParse({ caption: "C", actionLabel: "A", status: "doing" }).success).toBe(false);
  });

  it("status ripete esattamente i valori dell'asse di status-pill", () => {
    expect(linkedCard.fields.status.schema.unwrap().options).toEqual(statusPill.axes[0]!.values);
  });
});
