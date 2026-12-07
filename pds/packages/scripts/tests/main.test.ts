import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { TOOL_NAMES } from "../src/adapters/mcp/tools";
import { readPdsConfig } from "../src/adapters/project/config";
import { PATHS } from "../src/adapters/project/paths";
import { PDS_CONFIG } from "./fixtures/pds-config";

/**
 * L'entrypoint vero (`src/main.ts`) parte su stdio come lo avvia
 * `.mcp.json` (Story 2.24): `initialize` + `tools/list`, e lo stdout contiene
 * solo righe JSON-RPC. Con `read_config` si vede la root scelta all'avvio
 * (`PDS_ROOT`, Story 1.3). Nessun Penpot: queste richieste non lo leggono.
 */

const REQUESTS = [
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list" },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "read_config", arguments: {} } },
];

interface Message {
  jsonrpc: string;
  id?: number;
  result?: { tools?: { name: string }[]; structuredContent?: unknown };
}

/** Avvia `main.ts`; `PDS_ROOT` è solo quella passata, mai quella dell'ambiente dei test. */
function start(pdsRoot?: string) {
  const { PDS_ROOT: _inherited, ...env } = process.env;
  return spawnSync(process.execPath, ["--import", "tsx", "src/main.ts"], {
    cwd: PATHS.packageRoot,
    env: pdsRoot === undefined ? env : { ...env, PDS_ROOT: pdsRoot },
    encoding: "utf8",
    input: `${REQUESTS.map((request) => JSON.stringify(request)).join("\n")}\n`,
    timeout: 30_000,
  });
}

function messagesOf(stdout: string): Message[] {
  return stdout
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as Message);
}

let temp: string;

beforeAll(() => {
  temp = mkdtempSync(join(tmpdir(), "pds-main-"));
  writeFileSync(join(temp, "package.json"), JSON.stringify({ pds: PDS_CONFIG }));
});

afterAll(() => {
  rmSync(temp, { recursive: true, force: true });
});

describe("main.ts su stdio", () => {
  it("risponde con gli otto strumenti, stdout senza rumore; read_config dà la root di pds/", () => {
    const { status, stdout, stderr } = start();
    expect(status, stderr).toBe(0);
    const messages = messagesOf(stdout);
    expect(messages.every((message) => message.jsonrpc === "2.0")).toBe(true);
    expect(messages.map((message) => message.id)).toEqual([1, 2, 3]);
    expect(messages[1]!.result!.tools!.map((tool) => tool.name).sort()).toEqual([...TOOL_NAMES].sort());
    expect(messages[2]!.result!.structuredContent).toEqual({ root: PATHS.repoRoot, config: readPdsConfig(PATHS.repoRoot) });
  }, 40_000);

  it("PDS_ROOT vuota → la root di pds/", () => {
    const { status, stdout, stderr } = start("");
    expect(status, stderr).toBe(0);
    expect(messagesOf(stdout)[2]!.result!.structuredContent).toMatchObject({ root: PATHS.repoRoot });
  }, 40_000);

  it("PDS_ROOT valida → è la root del server", () => {
    const { status, stdout, stderr } = start(temp);
    expect(status, stderr).toBe(0);
    expect(messagesOf(stdout)[2]!.result!.structuredContent).toEqual({ root: temp, config: PDS_CONFIG });
  }, 40_000);

  it.each([
    ["relativa", () => "."],
    ["inesistente", () => join(temp, "non-esiste")],
    ["un file", () => join(temp, "package.json")],
  ])("PDS_ROOT %s → l'avvio fallisce e la nomina su stderr", (_label, value) => {
    const { status, stdout, stderr } = start(value());
    expect(status).not.toBe(0);
    expect(status).not.toBeNull();
    expect(stderr).toContain("✖ pds: avvio del server MCP fallito — PDS_ROOT");
    expect(stdout).toBe("");
  }, 40_000);
});
