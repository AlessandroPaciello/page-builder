import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { READ_TOKEN_CATALOG_CODE } from "../src/adapters/penpot/penpot-reader";
import { readComponentCode } from "../src/adapters/penpot/read-component";
import { PATHS } from "../src/adapters/project/paths";
import { componentPaths } from "../src/core";
import type { ThemeCatalog } from "../src/core/theme-generator";
import { badgeLettura, SCALE } from "./fixtures/components";
import { PDS_CONFIG } from "./fixtures/pds-config";

/**
 * Rigenerazione da una root diversa (initiative design system, Story 1.10): il
 * server vero (`src/main.ts` su stdio) con `PDS_ROOT` su un progetto
 * temporaneo, e un finto server MCP di Penpot su `127.0.0.1`. Passano tutti
 * gli adattatori veri: client Penpot, progetto, caricamento dei contratti.
 * Nessun Penpot né rete esterna.
 */

/** Cartelle e nome dei contratti diversi da quelli di `pds/` e di page-builder. */
const CONFIG = {
  ...PDS_CONFIG,
  tokens_dir: "stile/tema",
  ui_components_dir: "libreria/blocchi",
  contracts_dir: "schemi/contratti",
  contracts_package: "@altrove/contratti",
};

/** I token usati dal Badge di prova; la spaziatura dà la scala di `SCALE`. */
const CATALOG: ThemeCatalog = {
  themes: [],
  sets: [
    {
      name: "test",
      tokens: [
        ...["primary", "primary-foreground", "secondary", "destructive"].map((name) => ({ name, type: "color" as const, value: "#112233" })),
        ...SCALE.map((step) => ({ name: `spacing.${step.suffix}`, type: "spacing" as const, value: String(step.px) })),
        { name: "text.xs", type: "fontSizes" as const, value: "12" },
        { name: "text.sm", type: "fontSizes" as const, value: "14" },
      ],
    },
  ],
};

/** Cosa risponde il finto Penpot a ciascun sorgente che l'adattatore esegue. */
const ANSWERS = new Map<string, unknown>([
  [READ_TOKEN_CATALOG_CODE, CATALOG],
  [readComponentCode("badge"), { lettura: badgeLettura() }],
]);

/** I sorgenti ricevuti dal finto Penpot, in ordine. */
const executed: string[] = [];

/** Il solo tool `execute_code`, senza sessioni: un server e un trasporto per richiesta. */
function fakePenpot(): Server {
  return createServer((request, response) => {
    if (request.method !== "POST") {
      response.writeHead(405).end();
      return;
    }
    const mcp = new McpServer({ name: "finto-penpot", version: "0.0.0" });
    mcp.registerTool("execute_code", { inputSchema: { code: z.string() } }, ({ code }) => {
      executed.push(code);
      const result = ANSWERS.get(code);
      if (result === undefined) return { isError: true, content: [{ type: "text", text: "sorgente inatteso" }] };
      return { content: [{ type: "text", text: JSON.stringify({ result }) }] };
    });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    response.on("close", () => void mcp.close());
    void mcp.connect(transport).then(() => transport.handleRequest(request, response));
  });
}

/** I file sotto `dir` (relativi, in ordine) col contenuto; salta i nomi in `skip`. I link non si seguono. */
function snapshot(dir: string, skip: readonly string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (skip.includes(entry.name)) continue;
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out[relative(dir, full).replaceAll("\\", "/")] = readFileSync(full, "utf8");
    }
  };
  walk(dir);
  return out;
}

/** Artefatti dei comandi di `pds/`, che turbo può scrivere mentre girano i test. */
const ARTIFACTS = ["node_modules", "dist", "storybook-static", ".turbo", "tmp"];

let root: string;
let penpot: Server;
let client: Client;
let stderr = "";

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "pds-other-root-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "altrove", pds: CONFIG }));

  // Il pacchetto dei contratti di prova, col suo nome nuovo; importa solo `zod`.
  const contracts = join(root, CONFIG.contracts_dir);
  cpSync(join(PATHS.packageRoot, "tests/fixtures/contracts"), contracts, { recursive: true });
  const manifest = JSON.parse(readFileSync(join(contracts, "package.json"), "utf8")) as Record<string, unknown>;
  writeFileSync(join(contracts, "package.json"), JSON.stringify({ ...manifest, name: CONFIG.contracts_package }));
  mkdirSync(join(root, "node_modules"));
  symlinkSync(join(PATHS.packageRoot, "node_modules/zod"), join(root, "node_modules/zod"), "junction");

  penpot = fakePenpot();
  await new Promise<void>((resolve) => penpot.listen(0, "127.0.0.1", resolve));
  const { port } = penpot.address() as AddressInfo;

  // Avvio asincrono: il finto Penpot gira in questo processo. Il trasporto passa
  // al figlio solo le variabili di base più queste: nessun token ereditato.
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["--import", "tsx", "src/main.ts"],
    cwd: PATHS.packageRoot,
    env: { PDS_ROOT: root, PENPOT_MCP_URL: `http://127.0.0.1:${port}/mcp/stream` },
    stderr: "pipe",
  });
  transport.stderr?.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(transport);
}, 40_000);

afterAll(async () => {
  await client?.close();
  penpot?.closeAllConnections();
  await new Promise<void>((resolve) => (penpot ? penpot.close(() => resolve()) : resolve()));
  if (root) rmSync(root, { recursive: true, force: true });
});

interface ToolResult {
  isError?: boolean;
  structuredContent?: { written?: string[] };
  content: { text?: string }[];
}

/** Chiama uno strumento che scrive e restituisce i file scritti. */
async function writtenBy(name: string, args: Record<string, unknown>): Promise<string[]> {
  const result = (await client.callTool({ name, arguments: args })) as ToolResult;
  expect(result.isError, `${result.content.map((item) => item.text).join("\n")}\n${stderr}`).toBeFalsy();
  return result.structuredContent!.written!;
}

describe("rigenerazione da una root diversa", () => {
  it("tema e badge finiscono nelle cartelle configurate e solo lì; pds/ non cambia", async () => {
    const pdsBefore = snapshot(PATHS.repoRoot, ARTIFACTS);
    const projectBefore = snapshot(root, ["node_modules"]);

    const theme = await writtenBy("extract_theme", {});
    expect(theme).toEqual([`${CONFIG.tokens_dir}/theme.css`, `${CONFIG.tokens_dir}/tokens.generated.ts`, `${CONFIG.tokens_dir}/fonts.css`]);
    const badge = componentPaths(CONFIG.ui_components_dir, "badge");
    const component = await writtenBy("generate_component", { name: "badge" });
    expect(component).toEqual([badge.styles, badge.stories, badge.tsx]);

    const projectAfter = snapshot(root, ["node_modules"]);
    expect(Object.keys(projectAfter).sort()).toEqual([...Object.keys(projectBefore), ...theme, ...component].sort());
    expect(projectAfter).toMatchObject(projectBefore);
    // Il TSX è lo scaffold, che poi è dello sviluppatore: non porta il marker.
    for (const path of [...theme, badge.styles, badge.stories]) expect(projectAfter[path], path).toContain("@generated pds");
    expect(snapshot(PATHS.repoRoot, ARTIFACTS)).toEqual(pdsBefore);
    expect(executed).toContain(READ_TOKEN_CATALOG_CODE);
    expect(executed).toContain(readComponentCode("badge"));
  }, 60_000);
});
