import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";

import { componentPaths, groupVariantsResult, type Lettura } from "../../../src/core";
import { readPdsConfig } from "../../../src/adapters/project/config";
import { loadRegistries } from "../../../src/adapters/project/contracts";
import { createPdsServer } from "../../../src/adapters/mcp/server";
import { createContractsAdapter, createProjectAdapter } from "../../../src/adapters/project/adapter";
import type { PenpotPort } from "../../../src/app/ports";
import { layer, variantCell, variantReading } from "../../fixtures/components";
import { PDS_CONFIG } from "../../fixtures/pds-config";
import { PROJECT_ROOT } from "../../fixtures/project-root";

/**
 * Il pacchetto dei contratti arriva dal campo `pds`: pacchetti temporanei con
 * un nome e una cartella diversi da quelli del progetto, un contratto
 * (`pill`) e un asse di rendering (`glow`) che il progetto vero non ha. Il
 * server parte con le porte vere di progetto e contratti.
 */

const PACKAGE = "@altro/modelli";
const DIR = "libs/modelli";
const CONFIG = { ...PDS_CONFIG, contracts_dir: DIR, contracts_package: PACKAGE };

/** Il sorgente del pacchetto: `zod` è collegato nel suo `node_modules`, come in un progetto vero. */
const EXPORTS = {
  COMPONENT_CONTRACTS: `export const COMPONENT_CONTRACTS = {
  pill: { name: "pill", version: 3, axes: [{ name: "tone", type: "option", values: ["calm", "loud"], default: "calm" }], fields: { caption: { schema: z.string(), kind: "content" } } },
};`,
  SECTION_DEFINITIONS: "export const SECTION_DEFINITIONS = {};",
  RENDERING_AXES: `export const RENDERING_AXES = { pill: [{ name: "glow", values: ["off", "on"], base: "off", prefix: "data-[glow={value}]:" }] };`,
};

const SOURCE = ['import { z } from "zod";', ...Object.values(EXPORTS)].join("\n");

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

interface Fixture {
  readonly config?: Record<string, unknown>;
  readonly manifest?: Record<string, unknown>;
  readonly source?: string;
}

function projectRoot({ config = CONFIG, manifest, source = SOURCE }: Fixture = {}): string {
  const root = mkdtempSync(join(tmpdir(), "pds-contracts-"));
  roots.push(root);
  writeFileSync(join(root, "package.json"), JSON.stringify({ pds: config }));
  const dir = join(root, DIR);
  mkdirSync(join(dir, "src"), { recursive: true });
  mkdirSync(join(dir, "node_modules"));
  symlinkSync(dirname(createRequire(import.meta.url).resolve("zod/package.json")), join(dir, "node_modules", "zod"));
  writeFileSync(join(dir, "package.json"), JSON.stringify(manifest ?? { name: PACKAGE, type: "module", exports: { ".": "./src/index.ts" } }));
  writeFileSync(join(dir, "src", "index.ts"), source);
  return root;
}

const cell = (tone: string, glow: string, fill: string): Lettura["cells"][number] => ({
  variant: { tone, glow },
  root: layer({ name: "Pill", kind: "board", tokens: { fill }, style: { layoutDir: "row" } }),
});

const PILL: Lettura = {
  component: "Pill",
  pluginData: { contract: "pill@3" },
  cells: [cell("calm", "off", "primary"), cell("loud", "off", "secondary"), cell("calm", "on", "accent")],
};

/** Un Penpot finto che conta le chiamate: con un errore di caricamento non se ne fa nessuna. */
function adapter(calls: string[]): PenpotPort {
  return {
    readComponent: async () => {
      calls.push("readComponent");
      return PILL;
    },
    readTokenCatalog: async () => {
      calls.push("readTokenCatalog");
      return { themes: [], sets: [{ name: "test", tokens: ["primary", "secondary", "accent"].map((name) => ({ name, type: "color" as const, value: "#112233" })) }] };
    },
    groupVariants: async (component, plan) => {
      calls.push("groupVariants");
      return groupVariantsResult(plan(variantReading(component, [variantCell("Pill / tone=calm, glow=off", "a"), variantCell("Pill / tone=loud, glow=off", "b")])));
    },
  };
}

interface ToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  content: { type: string; text?: string }[];
}

async function connect(root: string) {
  const calls: string[] = [];
  const server = createPdsServer({ penpot: adapter(calls), project: createProjectAdapter(root), contracts: createContractsAdapter(root) });
  const client = new Client({ name: "test", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  const call = async (name: string, args: Record<string, unknown>) => (await client.callTool({ name, arguments: args })) as ToolResult;
  return { call, calls };
}

const textOf = (result: ToolResult): string => result.content.map((item) => item.text ?? "").join("\n");

const NEEDS_CONTRACTS = [
  ["verify_component", { name: "pill" }],
  ["build_order", { names: ["pill"] }],
  ["generate_component", { name: "pill" }],
  ["group_variants", { component: "pill" }],
] as const;

describe("un altro pacchetto di contratti", () => {
  it("verify_component e generate_component seguono i suoi contratti e i suoi assi di rendering", async () => {
    const root = projectRoot();
    const { call } = await connect(root);

    const verified = await call("verify_component", { name: "pill" });
    expect(verified.isError, textOf(verified)).toBeFalsy();
    expect(verified.structuredContent).toEqual({ findings: [] });

    const generated = await call("generate_component", { name: "pill" });
    expect(generated.isError, textOf(generated)).toBeFalsy();
    const paths = componentPaths(CONFIG.ui_components_dir, "pill");
    expect(generated.structuredContent).toMatchObject({ findings: [], written: expect.arrayContaining([paths.styles, paths.stories, paths.tsx]) });
    const styles = readFileSync(join(root, paths.styles), "utf8");
    expect(styles).toContain("data-[glow=on]:bg-accent");
    expect(styles).toContain('"loud"');
    expect(styles).toContain('contratto "pill" (v3)');
  });

  it("build_order e group_variants usano gli stessi registri", async () => {
    const { call } = await connect(projectRoot());
    expect((await call("build_order", { names: ["pill"] })).structuredContent).toEqual({ order: ["pill"], findings: [] });
    const grouped = await call("group_variants", { component: "pill" });
    expect(grouped.isError, textOf(grouped)).toBeFalsy();
    expect(grouped.structuredContent).toMatchObject({ component: "pill", axes: ["tone", "glow"] });
  });

  it.each([
    ["stringa", "./src/index.ts"],
    ["condizioni", { types: "./non-esiste.d.ts", import: "./src/index.ts" }],
    ["voce . con condizioni", { ".": { types: "./non-esiste.d.ts", default: "./src/index.ts" } }],
  ])("exports in forma di %s", async (_label, exports) => {
    const root = projectRoot({ manifest: { name: PACKAGE, type: "module", exports } });
    expect(Object.keys((await loadRegistries(root, CONFIG)).contracts)).toEqual(["pill"]);
  });
});

describe("errori di caricamento", () => {
  const broken: readonly [string, Fixture, readonly string[]][] = [
    ["contracts_dir senza package.json", { config: { ...CONFIG, contracts_dir: "altrove" } }, ["contracts_dir", "altrove", "package.json"]],
    ["nome del pacchetto diverso", { config: { ...CONFIG, contracts_package: "@altro/nome" } }, ["contracts_package", "@altro/nome", PACKAGE]],
    ["pacchetto senza exports", { manifest: { name: PACKAGE, type: "module" } }, [PACKAGE, "exports"]],
    ["il modulo lancia", { source: 'throw new Error("contratto rotto: pill");' }, [PACKAGE, "contratto rotto: pill"]],
    ["export mancante", { source: ['import { z } from "zod";', EXPORTS.COMPONENT_CONTRACTS, EXPORTS.SECTION_DEFINITIONS].join("\n") }, [PACKAGE, "RENDERING_AXES"]],
  ];

  it.each(broken)("%s → isError, senza toccare Penpot né il disco", async (_label, fixture, expected) => {
    const root = projectRoot(fixture);
    const { call, calls } = await connect(root);
    const before = readdirSync(root, { recursive: true }).sort();
    for (const [tool, args] of NEEDS_CONTRACTS) {
      const result = await call(tool, args);
      expect(result.isError, tool).toBe(true);
      for (const text of expected) expect(textOf(result), tool).toContain(text);
    }
    expect(calls).toEqual([]);
    expect(readdirSync(root, { recursive: true }).sort()).toEqual(before);
  });

  it("group_variants senza campo pds → isError che lo nomina, senza toccare Penpot", async () => {
    const root = projectRoot();
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    const { call, calls } = await connect(root);
    const result = await call("group_variants", { component: "pill" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('Manca il campo "pds"');
    expect(calls).toEqual([]);
  });

  it("gli strumenti senza contratti funzionano come prima", async () => {
    const { call } = await connect(projectRoot({ source: 'throw new Error("rotto");' }));
    for (const [tool, args] of [
      ["read_config", {}],
      ["extract_theme", {}],
      ["tokens_from_css", { css: ":root { --primary: #112233; }" }],
      ["describe_component", { name: "pill" }],
    ] as const) {
      const result = await call(tool, args);
      expect(result.isError, `${tool}: ${textOf(result)}`).toBeFalsy();
    }
  });
});

describe("il package.json committato", () => {
  it("carica i tre registri del pacchetto che dichiara", async () => {
    const config = readPdsConfig(PROJECT_ROOT);
    const registries = await loadRegistries(PROJECT_ROOT, config);
    const source = (await import(pathToFileURL(join(PROJECT_ROOT, config.contracts_dir, "src", "index.ts")).href)) as Record<string, object>;
    expect(Object.keys(registries.contracts).length).toBeGreaterThan(0);
    expect(Object.keys(registries.contracts)).toEqual(Object.keys(source.COMPONENT_CONTRACTS!));
    expect(Object.keys(registries.sections)).toEqual(Object.keys(source.SECTION_DEFINITIONS!));
    expect(registries.renderingAxes).toEqual(source.RENDERING_AXES);
  });
});
