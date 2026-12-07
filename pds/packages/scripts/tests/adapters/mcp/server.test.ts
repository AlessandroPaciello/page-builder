import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";

import { componentPaths, Finding, generateComponent, groupVariantsResult, Lettura, withGeneratedHeader, type Change, type GenerateResult, type Registries, type VariantCellsReading } from "../../../src/core";
import { createPdsServer, type PdsServerOptions } from "../../../src/adapters/mcp/server";
import { TOOL_NAMES } from "../../../src/adapters/mcp/tools";
import { createProjectAdapter } from "../../../src/adapters/project/adapter";
import type { PenpotPort } from "../../../src/app/ports";
import type { ThemeCatalog } from "../../../src/core/theme-generator";
import { PDS_CONFIG } from "../../fixtures/pds-config";
import { badgeLettura, CHIP_CELLS, GROUP_CONTRACTS, layer, REGISTRIES, SCALE, shopCardLettura, variantCell, variantReading } from "../../fixtures/components";
import { carouselLettura } from "../../fixtures/sections";

/**
 * Livello 2 della CI (Story 2.24): il server `pds` in memoria
 * (`InMemoryTransport`) con un adattatore Penpot finto costruito dalle
 * `Lettura` di `tests/fixtures/components.ts`. `generate_component` scrive in
 * una root temporanea, il cui `package.json` ha il campo `pds` di prova.
 */

/** Il catalogo dei token usati dalle fixture; la spaziatura dà la stessa scala di `SCALE`. */
const CATALOG: ThemeCatalog = {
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

const LETTURE: Readonly<Record<string, () => Lettura>> = {
  badge: () => badgeLettura(),
  "shop-card": () => shopCardLettura(),
  carousel: () => carouselLettura(),
};

/** Le letture di `group_variants`: le celle sciolte della Chip e il componente già raggruppato. */
const VARIANT_READINGS: Readonly<Record<string, VariantCellsReading>> = {
  chip: variantReading("chip", CHIP_CELLS),
  "multiselect-panel": variantReading("multiselect-panel", [variantCell("Multiselect Panel", "panel")]),
  "already-grouped": variantReading("chip", [], {
    container: { id: "container", name: "Chip", properties: ["size", "removable"], variants: [{ id: "a", name: "Chip", variant: { size: "md", removable: "false" } }] },
  }),
};

function adapter(overrides: Partial<PenpotPort> = {}): PenpotPort {
  return {
    readComponent: async (name) => {
      const make = LETTURE[name];
      if (make === undefined) throw new Error(`Nessun componente "${name}" in Penpot.`);
      return make();
    },
    readTokenCatalog: async () => structuredClone(CATALOG),
    // Il finto Penpot di `group_variants`: applica il piano del nucleo a una
    // lettura di prova, senza scrivere niente.
    groupVariants: async (component, plan) => {
      const reading = VARIANT_READINGS[component] ?? { component, boards: [], available: [] };
      return groupVariantsResult(plan(reading));
    },
    ...overrides,
  };
}

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "pds-server-"));
  roots.push(root);
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const manifest = (pds: unknown): string => JSON.stringify({ name: "x", pds });

/** Un client sul server; una root senza `package.json` riceve il campo `pds` di prova. */
async function connect(
  options: Partial<Pick<PdsServerOptions, "penpot" | "generate">> & { root?: string; contracts?: Registries["contracts"] } = {},
): Promise<{ client: Client; root: string }> {
  const root = options.root ?? tempRoot();
  if (!existsSync(join(root, "package.json"))) writeFileSync(join(root, "package.json"), manifest(PDS_CONFIG));
  const server = createPdsServer({
    penpot: options.penpot ?? adapter(),
    project: createProjectAdapter(root),
    // I registri sono quelli delle fixture: la porta contratti non legge il disco.
    contracts: { load: async () => ({ ...REGISTRIES, ...(options.contracts === undefined ? {} : { contracts: options.contracts }) }) },
    ...(options.generate === undefined ? {} : { generate: options.generate }),
  });
  const client = new Client({ name: "test", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { client, root };
}

interface ToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  content: { type: string; text?: string }[];
}

async function call(client: Client, name: string, args: Record<string, unknown>): Promise<ToolResult> {
  return (await client.callTool({ name, arguments: args })) as ToolResult;
}

const textOf = (result: ToolResult): string => result.content.map((item) => item.text ?? "").join("\n");

/** Tutti i file sotto `root`, tranne il suo `package.json` (path relativi a barre, in ordine), con il contenuto. */
function snapshot(root: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (dir: string, prefix: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
      else if (rel !== "package.json") out[rel] = readFileSync(join(dir, entry.name), "utf8");
    }
  };
  if (existsSync(root)) walk(root, "");
  return out;
}

function put(root: string, path: string, content: string): void {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), content);
}

const BADGE = componentPaths(PDS_CONFIG.ui_components_dir, "badge");
const SHOP_CARD = componentPaths(PDS_CONFIG.ui_components_dir, "shop-card");
const CAROUSEL = componentPaths(PDS_CONFIG.ui_components_dir, "carousel");

describe("tools/list", () => {
  it("espone gli otto strumenti", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([...TOOL_NAMES].sort());
  });
});

describe("read_config (Story 1.3)", () => {
  it("restituisce la root attiva e il campo pds del suo package.json, senza scrivere", async () => {
    const { client, root } = await connect();
    put(root, "package.json", manifest(PDS_CONFIG));
    const before = snapshot(root);
    const result = await call(client, "read_config", {});
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toEqual({ root, config: PDS_CONFIG });
    expect(snapshot(root)).toEqual(before);
  });

  it("si chiama anche senza arguments ed è dichiarato di sola lettura", async () => {
    const { client, root } = await connect();
    put(root, "package.json", manifest(PDS_CONFIG));
    expect(((await client.callTool({ name: "read_config" })) as ToolResult).isError).toBeFalsy();
    const tool = (await client.listTools()).tools.find((item) => item.name === "read_config")!;
    expect(tool.annotations?.readOnlyHint).toBe(true);
    expect(tool.inputSchema.properties ?? {}).toEqual({});
  });

  it("rilegge il file a ogni chiamata: la modifica si vede senza riavvio", async () => {
    const { client, root } = await connect();
    put(root, "package.json", manifest(PDS_CONFIG));
    await call(client, "read_config", {});
    put(root, "package.json", manifest({ ...PDS_CONFIG, tokens_dir: "altrove" }));
    expect((await call(client, "read_config", {})).structuredContent).toMatchObject({ config: { tokens_dir: "altrove" } });
  });

  it("campo errato → isError che nomina le chiavi", async () => {
    const { client, root } = await connect();
    put(root, "package.json", manifest({ ...PDS_CONFIG, tokens_dir: 3, token_dir: "x" }));
    const result = await call(client, "read_config", {});
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("tokens_dir");
    expect(textOf(result)).toContain("token_dir: chiave sconosciuta");
  });
});

describe("describe_component", () => {
  it("restituisce la Lettura dell'adattatore, valida per lo schema", async () => {
    const { client } = await connect();
    const result = await call(client, "describe_component", { name: "badge" });
    expect(result.isError).toBeFalsy();
    expect(Lettura.parse(result.structuredContent)).toEqual(badgeLettura());
  });

  it("ingresso invalido ({name: 3}) → isError di validazione", async () => {
    const { client } = await connect();
    const result = await call(client, "describe_component", { name: 3 });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Input validation error/);
  });

  it("l'adattatore fallisce → isError col messaggio, il server resta vivo", async () => {
    const { client } = await connect({
      penpot: adapter({
        readComponent: async () => {
          throw new Error("Penpot non risponde (timeout)");
        },
      }),
    });
    const result = await call(client, "describe_component", { name: "badge" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("Penpot non risponde (timeout)");
    // Una seconda chiamata risponde ancora: nessun crash.
    expect((await client.listTools()).tools).toHaveLength(TOOL_NAMES.length);
  });
});

describe("verify_component", () => {
  it("Badge pulito: nessun blocco né domanda (senza TSX lo scaffold non chiede niente)", async () => {
    const { client } = await connect();
    const result = await call(client, "verify_component", { name: "badge" });
    expect(result.isError).toBeFalsy();
    const findings = Finding.array().parse(result.structuredContent!.findings);
    expect(findings.filter((finding) => finding.level !== "avviso")).toEqual([]);
  });

  it("legge il TSX dal disco: una parte che il TSX non usa dà l'avviso di export inutilizzato", async () => {
    const { client, root } = await connect();
    put(root, BADGE.tsx, "export function Badge() { return null; }\n");
    const result = await call(client, "verify_component", { name: "badge" });
    const findings = Finding.array().parse(result.structuredContent!.findings);
    expect(findings.some((finding) => finding.level === "avviso" && finding.message.includes("label"))).toBe(true);
  });

  it("layer senza part → la domanda del nucleo, così com'è", async () => {
    const { client } = await connect({
      penpot: adapter({ readComponent: async () => badgeLettura(() => [layer({ name: "Testo", kind: "text" })]) }),
    });
    const result = await call(client, "verify_component", { name: "badge" });
    const findings = Finding.array().parse(result.structuredContent!.findings);
    expect(findings.some((finding) => finding.level === "domanda" && finding.key === "part")).toBe(true);
  });

  it("ingresso invalido (senza name) → isError", async () => {
    const { client } = await connect();
    const result = await call(client, "verify_component", {});
    expect(result.isError).toBe(true);
  });
});

describe("build_order", () => {
  it("ShopCard⊃Badge, nessuno generato → badge prima di shop-card", async () => {
    const { client } = await connect();
    const result = await call(client, "build_order", { names: ["shop-card", "badge"] });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ order: ["badge", "shop-card"], findings: [] });
  });

  it("i generati vengono dal disco: Badge con styles.ts @generated basta a ShopCard da sola", async () => {
    const { client, root } = await connect();
    expect((await call(client, "build_order", { names: ["shop-card"] })).structuredContent!.order).toEqual([]);
    put(root, BADGE.styles, withGeneratedHeader("export {};\n"));
    expect((await call(client, "build_order", { names: ["shop-card"] })).structuredContent).toEqual({ order: ["shop-card"], findings: [] });
  });

  it("uno styles.ts senza marker non conta come generato", async () => {
    const { client, root } = await connect();
    put(root, BADGE.styles, "export {};\n");
    const result = await call(client, "build_order", { names: ["shop-card"] });
    expect(result.structuredContent!.order).toEqual([]);
    expect(Finding.array().parse(result.structuredContent!.findings)[0]!.level).toBe("blocco");
  });

  it("ingresso invalido (names vuoto) → isError", async () => {
    const { client } = await connect();
    expect((await call(client, "build_order", { names: [] })).isError).toBe(true);
  });

  it("una sezione (Carousel) è una lettura valida: ordine col suo nome, esempi dello slot esclusi", async () => {
    const { client } = await connect();
    const result = await call(client, "build_order", { names: ["carousel"] });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toEqual({ order: ["carousel"], findings: [] });
  });
});

describe("generate_component", () => {
  it("Badge pulito, root vuota → written = styles, stories, tsx nella cartella del componente", async () => {
    const { client, root } = await connect();
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    const { written, changes } = result.structuredContent as { written: string[]; changes: Change[] };
    expect(written).toEqual([BADGE.styles, BADGE.stories, BADGE.tsx]);
    for (const change of changes) {
      if (change.action === "elimina") continue;
      expect(readFileSync(join(root, change.path), "utf8")).toBe(change.content);
    }
    expect(Object.keys(snapshot(root)).sort()).toEqual([BADGE.stories, BADGE.styles, BADGE.tsx].sort());
  });

  it("TSX esistente modificato: resta identico byte per byte e nessun Change lo tocca", async () => {
    const { client, root } = await connect();
    await call(client, "generate_component", { name: "badge" });
    const mine = `${readFileSync(join(root, BADGE.tsx), "utf8")}// mio\r\n`;
    writeFileSync(join(root, BADGE.tsx), mine);
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    const { changes, written } = result.structuredContent as { changes: Change[]; written: string[] };
    expect(changes.filter((change) => change.path === BADGE.tsx)).toEqual([]);
    expect(written).toEqual([]);
    expect(readFileSync(join(root, BADGE.tsx), "utf8")).toBe(mine);
  });

  it("domanda aperta (layer senza part) → findings con la domanda, written: [], disco invariato", async () => {
    const { client, root } = await connect({
      penpot: adapter({ readComponent: async () => badgeLettura(() => [layer({ name: "Testo", kind: "text" })]) }),
    });
    put(root, "README.md", "x\n");
    const before = snapshot(root);
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError).toBeFalsy();
    const { findings, written, changes } = result.structuredContent as { findings: Finding[]; written: string[]; changes: Change[] };
    expect(findings.some((finding) => finding.level === "domanda")).toBe(true);
    expect(written).toEqual([]);
    expect(changes).toEqual([]);
    expect(snapshot(root)).toEqual(before);
  });

  it("annidato non generato: ShopCard senza badge/Badge.styles.ts → blocco, niente scritto", async () => {
    const { client, root } = await connect();
    const result = await call(client, "generate_component", { name: "shop-card" });
    expect(result.isError).toBeFalsy();
    const { findings, written } = result.structuredContent as { findings: Finding[]; written: string[] };
    expect(findings.some((finding) => finding.level === "blocco" && finding.message.includes("badge"))).toBe(true);
    expect(written).toEqual([]);
    expect(snapshot(root)).toEqual({});
  });

  it("ShopCard dopo Badge (nell'ordine di build_order) → scritta nella sua cartella", async () => {
    const { client, root } = await connect();
    await call(client, "generate_component", { name: "badge" });
    const result = await call(client, "generate_component", { name: "shop-card" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect((result.structuredContent as { written: string[] }).written).toEqual([SHOP_CARD.styles, SHOP_CARD.stories, SHOP_CARD.tsx]);
    expect(existsSync(join(root, SHOP_CARD.styles))).toBe(true);
  });

  it("layer rinominato: la cartella è quella del contratto (domains/carousel/), non del layer", async () => {
    const { client, root } = await connect({
      penpot: adapter({ readComponent: async () => ({ ...carouselLettura(), component: "Prodotti" }) }),
    });
    const result = await call(client, "generate_component", { name: "prodotti" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect((result.structuredContent as { written: string[] }).written).toEqual([CAROUSEL.styles, CAROUSEL.stories, CAROUSEL.tsx]);
    expect(existsSync(join(root, CAROUSEL.styles))).toBe(true);
    expect(snapshot(root)).toEqual({
      [CAROUSEL.styles]: expect.any(String),
      [CAROUSEL.stories]: expect.any(String),
      [CAROUSEL.tsx]: expect.any(String),
    });
  });

  /** Un nucleo finto che restituisce i `changes` dati, senza esiti. */
  const fakeCore =
    (changes: Change[]) =>
    (): GenerateResult => ({ changes, findings: [], suggestions: [] });

  it.each([
    ["con ..", `${BADGE.styles.replace("badge/Badge.styles.ts", "badge/../x.ts")}`],
    ["fuori cartella", "../x"],
    ["assoluto", "/tmp/pds-x.ts"],
    ["in un altro componente", SHOP_CARD.styles],
  ])("path %s → isError, niente scritto (neanche i Change validi)", async (_label, path) => {
    const root = tempRoot();
    const { client } = await connect({
      root,
      generate: fakeCore([
        { action: "crea", path: BADGE.styles, content: "ok\n" },
        { action: "crea", path, content: "fuori\n" },
      ]),
    });
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain(path);
    expect(snapshot(root)).toEqual({});
  });

  it("crea su un file che esiste → isError, niente scritto", async () => {
    const { client, root } = await connect({ generate: fakeCore([{ action: "crea", path: BADGE.tsx, content: "nuovo\n" }]) });
    put(root, BADGE.tsx, "mio\n");
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError).toBe(true);
    expect(readFileSync(join(root, BADGE.tsx), "utf8")).toBe("mio\n");
  });

  it("elimina e aggiorna toccano solo un file con marker", async () => {
    const { client, root } = await connect({ generate: fakeCore([{ action: "elimina", path: BADGE.tsx }]) });
    put(root, BADGE.tsx, "mio\n");
    expect((await call(client, "generate_component", { name: "badge" })).isError).toBe(true);
    expect(readFileSync(join(root, BADGE.tsx), "utf8")).toBe("mio\n");

    const second = await connect({ root, generate: fakeCore([{ action: "aggiorna", path: BADGE.tsx, content: "sovrascritto\n" }]) });
    expect((await call(second.client, "generate_component", { name: "badge" })).isError).toBe(true);
    expect(readFileSync(join(root, BADGE.tsx), "utf8")).toBe("mio\n");

    put(root, BADGE.stories, withGeneratedHeader("vecchio\n"));
    const third = await connect({ root, generate: fakeCore([{ action: "elimina", path: BADGE.stories }]) });
    const result = await call(third.client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(existsSync(join(root, BADGE.stories))).toBe(false);
  });

  it("aggiorna su un file con marker e contenuto vecchio → scritto, path in written", async () => {
    const fresh = withGeneratedHeader("nuovo\n");
    const { client, root } = await connect({ generate: fakeCore([{ action: "aggiorna", path: BADGE.styles, content: fresh }]) });
    put(root, BADGE.styles, withGeneratedHeader("vecchio\n"));
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect((result.structuredContent as { written: string[] }).written).toEqual([BADGE.styles]);
    expect(readFileSync(join(root, BADGE.styles), "utf8")).toBe(fresh);
  });

  it("due crea sullo stesso file → isError, disco vuoto", async () => {
    const { client, root } = await connect({
      generate: fakeCore([
        { action: "crea", path: BADGE.styles, content: "a\n" },
        { action: "crea", path: BADGE.styles, content: "b\n" },
      ]),
    });
    expect((await call(client, "generate_component", { name: "badge" })).isError).toBe(true);
    expect(snapshot(root)).toEqual({});
  });

  it.each([
    ["aggiorna", { action: "aggiorna", path: BADGE.styles, content: "x\n" }],
    ["elimina", { action: "elimina", path: BADGE.styles }],
  ] as const)("%s su un file che non esiste → isError", async (_label, change) => {
    const { client, root } = await connect({ generate: fakeCore([change]) });
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("non esiste");
    expect(snapshot(root)).toEqual({});
  });

  it("con un blocco del nucleo non si scrive niente, anche se ci sono changes", async () => {
    const { client, root } = await connect({
      generate: () => ({ changes: [{ action: "crea", path: BADGE.styles, content: "x\n" }], findings: [{ level: "blocco", where: "x", message: "no" }], suggestions: [] }),
    });
    const result = await call(client, "generate_component", { name: "badge" });
    expect((result.structuredContent as { written: string[] }).written).toEqual([]);
    expect(snapshot(root)).toEqual({});
  });

  it("il generatore vero è il default", async () => {
    const { client, root } = await connect({ generate: generateComponent });
    expect((await call(client, "generate_component", { name: "badge" })).isError).toBeFalsy();
    expect(existsSync(join(root, BADGE.styles))).toBe(true);
  });

  it("ingresso invalido ({name: 3}) → isError, niente scritto", async () => {
    const { client, root } = await connect();
    const result = await call(client, "generate_component", { name: 3 });
    expect(result.isError).toBe(true);
    expect(snapshot(root)).toEqual({});
  });

  it("il catalogo token non si legge → isError col messaggio", async () => {
    const { client } = await connect({
      penpot: adapter({
        readTokenCatalog: async () => {
          throw new Error("catalogo irraggiungibile");
        },
      }),
    });
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("catalogo irraggiungibile");
  });
});

describe("group_variants (Story 2.36)", () => {
  it("set completo → raggruppato, assi e celle in ordine di matrice; nessun file scritto", async () => {
    const { client, root } = await connect({ contracts: GROUP_CONTRACTS });
    const result = await call(client, "group_variants", { component: "chip" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toEqual({
      outcome: "raggruppato",
      component: "chip",
      container: "Chip",
      axes: ["size", "removable"],
      cells: CHIP_CELLS.map((cell) => ({
        name: cell.name,
        variant: { size: cell.name.includes("size=md") ? "md" : "sm", removable: cell.name.includes("removable=true") ? "true" : "false" },
      })),
    });
    expect(snapshot(root)).toEqual({});
  });

  it("cella di partenza mancante → isError che la nomina, nessuna scrittura", async () => {
    let writes = 0;
    const { client } = await connect({
      contracts: GROUP_CONTRACTS,
      penpot: adapter({
        groupVariants: async (_component, plan) => {
          const reading = variantReading("chip", CHIP_CELLS.filter((cell) => cell.id !== "chip-md-false"));
          const decision = plan(reading);
          if (decision.write) writes += 1;
          return groupVariantsResult(decision);
        },
      }),
    });
    const result = await call(client, "group_variants", { component: "chip" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("cella di partenza");
    expect(writes).toBe(0);
  });

  it("combinazione non disegnata → raggruppato con la nota notDrawn", async () => {
    const { client } = await connect({
      contracts: GROUP_CONTRACTS,
      penpot: adapter({
        groupVariants: async (_component, plan) => groupVariantsResult(plan(variantReading("chip", CHIP_CELLS.filter((cell) => cell.id !== "chip-sm-true")))),
      }),
    });
    const result = await call(client, "group_variants", { component: "chip" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ outcome: "raggruppato", notDrawn: ["Chip / size=sm, removable=true"] });
  });

  it("componente già raggruppato → già raggruppato, una lettura sola", async () => {
    const { client } = await connect({ contracts: GROUP_CONTRACTS });
    const result = await call(client, "group_variants", { component: "already-grouped" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ outcome: "già raggruppato", component: "chip", container: "Chip", axes: ["size", "removable"] });
  });

  it("componente a cella sola (Multiselect Panel) → singolo, nessuna scrittura", async () => {
    const { client } = await connect({ contracts: GROUP_CONTRACTS });
    const result = await call(client, "group_variants", { component: "multiselect-panel" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ outcome: "singolo", component: "multiselect-panel", axes: [] });
  });

  it("ingresso invalido (senza component) → isError, nessuna scrittura", async () => {
    const { client, root } = await connect({ contracts: GROUP_CONTRACTS });
    const result = await call(client, "group_variants", {});
    expect(result.isError).toBe(true);
    expect(snapshot(root)).toEqual({});
  });

  it("nome senza contratto e senza celle in Penpot → isError che nomina il componente", async () => {
    const { client } = await connect({ contracts: GROUP_CONTRACTS });
    const result = await call(client, "group_variants", { component: "nope" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("nessun componente «nope»");
  });
});

describe("tokens_from_css ed extract_theme (Story 2.26)", () => {
  const SEED = `@theme {
  --color-primary: var(--color-neutral-900);
  --color-ring: var(--color-neutral-400);
}
[data-brand="ocean"] {
  --color-primary: var(--color-blue-600);
}
`;

  it("tokens_from_css sul seme: set, temi e avvisi, senza toccare il disco", async () => {
    const { client, root } = await connect();
    const result = await call(client, "tokens_from_css", { css: SEED });
    expect(result.isError, textOf(result)).toBeFalsy();
    const { sets, themes, warnings } = result.structuredContent as {
      sets: { name: string }[];
      themes: { group: string; name: string }[];
      warnings: { var: string; why: string }[];
    };
    expect(sets.map((set) => set.name)).toEqual(["tailwind", "semantic", "brand/ocean"]);
    expect(themes).toEqual([
      { group: "brand", name: "default", sets: [] },
      { group: "brand", name: "ocean", sets: ["brand/ocean"] },
    ]);
    expect(warnings.length).toBeGreaterThan(0);
    expect(snapshot(root)).toEqual({});
  });

  it("tokens_from_css senza css → isError di validazione", async () => {
    const { client } = await connect();
    const result = await call(client, "tokens_from_css", {});
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Input validation error/);
  });

  it("extract_theme scrive theme.css, tokens.generated.ts e fonts.css e restituisce i pacchetti", async () => {
    const { client, root } = await connect();
    const result = await call(client, "extract_theme", {});
    expect(result.isError, textOf(result)).toBeFalsy();
    const { written, packages } = result.structuredContent as { written: string[]; packages: string[] };
    expect(written).toEqual([`${PDS_CONFIG.tokens_dir}/theme.css`, `${PDS_CONFIG.tokens_dir}/tokens.generated.ts`, `${PDS_CONFIG.tokens_dir}/fonts.css`]);
    expect(existsSync(join(root, `${PDS_CONFIG.tokens_dir}/theme.css`))).toBe(true);
    expect(readFileSync(join(root, `${PDS_CONFIG.tokens_dir}/theme.css`), "utf8")).toContain("@generated pds");
    expect(packages).toEqual([]);
  });

  it("extract_theme non sovrascrive un file del tema senza marker", async () => {
    const { client, root } = await connect();
    put(root, `${PDS_CONFIG.tokens_dir}/theme.css`, "mio\n");
    const result = await call(client, "extract_theme", {});
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("senza il marker @generated");
    expect(readFileSync(join(root, `${PDS_CONFIG.tokens_dir}/theme.css`), "utf8")).toBe("mio\n");
  });

  it("extract_theme con fonts non valido → isError di validazione", async () => {
    const { client } = await connect();
    const result = await call(client, "extract_theme", { fonts: "woff2" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Input validation error/);
  });

  it("extract_theme con un argomento estraneo → isError di validazione", async () => {
    const { client } = await connect();
    const result = await call(client, "extract_theme", { root: 3 });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Input validation error/);
  });

  it("extract_theme sull'uscita di tokens_from_css servita dall'adattatore finto: theme.css dalla base, brand-ocean.css con le tre variabili (AC 2)", async () => {
    const seed = readFileSync(new URL("../../fixtures/seed-theme.css", import.meta.url), "utf8");
    const { client: first } = await connect();
    const tokens = (await call(first, "tokens_from_css", { css: seed })).structuredContent as unknown as ThemeCatalog;
    const { client, root } = await connect({ penpot: adapter({ readTokenCatalog: async () => ({ sets: tokens.sets, themes: tokens.themes }) }) });
    const result = await call(client, "extract_theme", {});
    expect(result.isError, textOf(result)).toBeFalsy();
    const theme = readFileSync(join(root, `${PDS_CONFIG.tokens_dir}/theme.css`), "utf8");
    expect(theme).toContain("--color-primary: var(--color-neutral-900);");
    const ocean = readFileSync(join(root, `${PDS_CONFIG.tokens_dir}/themes/brand-ocean.css`), "utf8");
    expect([...ocean.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1])).toEqual(["--color-primary", "--color-primary-foreground", "--color-ring"]);
  });

  it("extract_theme legge anche i set che nessun tema attiva (set non attivi)", async () => {
    const catalog: ThemeCatalog = {
      themes: [{ group: "mode", name: "light", sets: ["attivo"] }],
      sets: [
        { name: "attivo", tokens: [{ name: "color.primary", type: "color", value: "#111111" }] },
        { name: "inattivo", tokens: [{ name: "color.extra", type: "color", value: "#222222" }] },
      ],
    };
    const { client, root } = await connect({ penpot: adapter({ readTokenCatalog: async () => catalog }) });
    const result = await call(client, "extract_theme", {});
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(readFileSync(join(root, `${PDS_CONFIG.tokens_dir}/theme.css`), "utf8")).toContain("--color-extra: #222222;");
  });

  it("extract_theme con una collisione vera nella base → isError che nomina i due token, nessun file scritto", async () => {
    const catalog: ThemeCatalog = {
      themes: [],
      sets: [
        { name: "a", tokens: [{ name: "color.dup", type: "color", value: "#111111" }] },
        { name: "b", tokens: [{ name: "dup", type: "color", value: "#222222" }] },
      ],
    };
    const { client, root } = await connect({ penpot: adapter({ readTokenCatalog: async () => catalog }) });
    const result = await call(client, "extract_theme", {});
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('"color.dup"');
    expect(textOf(result)).toContain('"dup"');
    expect(snapshot(root)).toEqual({});
  });

  it("extract_theme: il catalogo token non si legge → isError col messaggio", async () => {
    const { client } = await connect({
      penpot: adapter({
        readTokenCatalog: async () => {
          throw new Error("catalogo irraggiungibile");
        },
      }),
    });
    const result = await call(client, "extract_theme", {});
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("catalogo irraggiungibile");
  });
});

describe("i percorsi vengono dal campo pds (Story 1.4)", () => {
  const MOVED = { ...PDS_CONFIG, tokens_dir: "design/tema", ui_components_dir: "lib/componenti" };
  const writtenBy = (result: ToolResult): string[] => (result.structuredContent as { written: string[] }).written;

  it.each([
    ["scritte pulite", MOVED],
    ["non normalizzate", { ...MOVED, tokens_dir: "./design/tema/", ui_components_dir: "./lib/componenti/" }],
    ["con barre rovesciate", { ...MOVED, tokens_dir: "design\\tema", ui_components_dir: ".\\lib\\componenti\\" }],
  ])("cartelle %s: extract_theme e generate_component scrivono solo lì, gli altri leggono lì", async (_label, config) => {
    const { client, root } = await connect();
    put(root, "package.json", manifest(config));

    const theme = await call(client, "extract_theme", {});
    expect(theme.isError, textOf(theme)).toBeFalsy();
    expect(writtenBy(theme)).toEqual(["design/tema/theme.css", "design/tema/tokens.generated.ts", "design/tema/fonts.css"]);

    const component = await call(client, "generate_component", { name: "badge" });
    expect(component.isError, textOf(component)).toBeFalsy();
    const badge = componentPaths("lib/componenti", "badge");
    expect(writtenBy(component)).toEqual([badge.styles, badge.stories, badge.tsx]);
    expect(Object.keys(snapshot(root)).sort()).toEqual([...writtenBy(theme), ...writtenBy(component)].sort());

    // build_order vede il Badge generato lì.
    expect((await call(client, "build_order", { names: ["shop-card"] })).structuredContent).toEqual({ order: ["shop-card"], findings: [] });
    // verify_component legge il TSX di lì: una parte non usata dà l'avviso.
    writeFileSync(join(root, badge.tsx), "export function Badge() { return null; }\n");
    const verified = await call(client, "verify_component", { name: "badge" });
    const findings = Finding.array().parse(verified.structuredContent!.findings);
    expect(findings.some((finding) => finding.level === "avviso" && finding.message.includes("label"))).toBe(true);
  });

  it("ui_components_dir cambiata a server avviato: la chiamata dopo scrive nella cartella nuova", async () => {
    const { client, root } = await connect();
    await call(client, "generate_component", { name: "badge" });
    put(root, "package.json", manifest(MOVED));
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(writtenBy(result)[0]).toBe("lib/componenti/badge/Badge.styles.ts");
    expect(existsSync(join(root, "lib/componenti/badge/Badge.styles.ts"))).toBe(true);
  });

  const OTHER_IMPORTS = { cn_import: "~/stile/cn", variants_import: "@acme/cva", story_types_import: "@acme/story-types" };
  const read = (root: string, path: string): string => readFileSync(join(root, path), "utf8");

  it("convenzione di import cambiata a server avviato: styles e stories aggiornati, TSX intatto, un componente nuovo la usa (Story 1.6)", async () => {
    const { client, root } = await connect();
    await call(client, "generate_component", { name: "badge" });
    const tsx = read(root, BADGE.tsx);
    expect(tsx).toContain(`from "${PDS_CONFIG.cn_import}";`);
    expect(read(root, BADGE.styles)).toContain(`from "${PDS_CONFIG.variants_import}";`);
    expect(read(root, BADGE.stories)).toContain(`from "${PDS_CONFIG.story_types_import}";`);

    put(root, "package.json", manifest({ ...PDS_CONFIG, ...OTHER_IMPORTS }));
    const result = await call(client, "generate_component", { name: "badge" });
    expect(result.isError, textOf(result)).toBeFalsy();
    expect(writtenBy(result)).toEqual([BADGE.styles, BADGE.stories]);
    expect(read(root, BADGE.styles)).toContain(`from "${OTHER_IMPORTS.variants_import}";`);
    expect(read(root, BADGE.stories)).toContain(`from "${OTHER_IMPORTS.story_types_import}";`);
    expect(read(root, BADGE.tsx)).toBe(tsx);

    await call(client, "generate_component", { name: "carousel" });
    expect(read(root, CAROUSEL.tsx)).toContain(`from "${OTHER_IMPORTS.cn_import}";`);
  });

  it.each(["cn_import", "variants_import", "story_types_import"] as const)("generate_component senza %s o con \"\" → isError che nomina la chiave, niente scritto", async (key) => {
    const { [key]: _omitted, ...missing } = PDS_CONFIG;
    for (const [config, message] of [
      [missing, `${key}: manca`],
      [{ ...PDS_CONFIG, [key]: "" }, `${key}: non può essere vuota`],
    ] as const) {
      const { client, root } = await connect();
      put(root, "package.json", manifest(config));
      const result = await call(client, "generate_component", { name: "badge" });
      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain(message);
      expect(snapshot(root)).toEqual({});
    }
  });

  const PATH_TOOLS = [
    ["verify_component", { name: "badge" }],
    ["build_order", { names: ["badge"] }],
    ["generate_component", { name: "badge" }],
    ["extract_theme", {}],
  ] as const;

  it.each(PATH_TOOLS)("%s con un campo pds assente o errato → isError di readPdsConfig, niente scritto e Penpot non letto", async (tool, args) => {
    let reads = 0;
    const counted = async (): Promise<never> => {
      reads += 1;
      throw new Error("Penpot non andava letto");
    };
    for (const [content, message] of [
      [JSON.stringify({ name: "x" }), 'Manca il campo "pds"'],
      [manifest({ ...PDS_CONFIG, tokens_dir: 3, ui_components_dir: "../fuori" }), 'Campo "pds" non valido'],
    ] as const) {
      const { client, root } = await connect({ penpot: adapter({ readComponent: counted, readTokenCatalog: counted }) });
      put(root, "package.json", content);
      const result = await call(client, tool, args);
      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain(message);
      expect(snapshot(root)).toEqual({});
    }
    expect(reads).toBe(0);
  });

  it.each([
    ["describe_component", { name: "badge" }],
    ["tokens_from_css", { css: "@theme { --color-primary: #111111; }" }],
  ] as const)("%s non usa percorsi: funziona anche senza campo pds", async (tool, args) => {
    const { client, root } = await connect();
    put(root, "package.json", JSON.stringify({ name: "x" }));
    const result = await call(client, tool, args);
    expect(result.isError, textOf(result)).toBeFalsy();
  });
});
