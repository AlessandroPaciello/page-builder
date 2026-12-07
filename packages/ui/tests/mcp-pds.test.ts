// @vitest-environment node
/// <reference types="node" />
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * `scripts/mcp-pds.sh`, come lo avviano i client MCP: il server di `pds/`
 * lavora su questo repo, e una `PDS_ROOT` già impostata vince.
 */

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const manifest = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")) as { pds: Record<string, unknown> };

const REQUESTS = [
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "read_config", arguments: {} } },
];

/** La risposta di `read_config`; `PDS_ROOT` è solo quella passata. */
function readConfig(pdsRoot?: string): unknown {
  const { PDS_ROOT: _inherited, ...env } = process.env;
  const { stdout, stderr } = spawnSync("bash", [join(repoRoot, "scripts/mcp-pds.sh")], {
    env: pdsRoot === undefined ? env : { ...env, PDS_ROOT: pdsRoot },
    encoding: "utf8",
    input: `${REQUESTS.map((request) => JSON.stringify(request)).join("\n")}\n`,
    timeout: 30_000,
  });
  const answer = stdout
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as { id?: number; result?: { structuredContent?: unknown } })
    .find((message) => message.id === 2);
  expect(answer, stderr).toBeDefined();
  return answer!.result!.structuredContent;
}

describe("scripts/mcp-pds.sh", () => {
  it("senza PDS_ROOT: la root è il repo, coi contratti di @app/contracts", () => {
    expect(readConfig()).toMatchObject({ root: repoRoot.replace(/\/$/, ""), config: { contracts_package: "@app/contracts" } });
  }, 40_000);

  it("una PDS_ROOT già impostata vince", () => {
    const other = mkdtempSync(join(tmpdir(), "mcp-pds-"));
    try {
      writeFileSync(join(other, "package.json"), JSON.stringify({ pds: { ...manifest.pds, contracts_package: "@acme/contracts" } }));
      expect(readConfig(other)).toMatchObject({ root: other, config: { contracts_package: "@acme/contracts" } });
    } finally {
      rmSync(other, { recursive: true, force: true });
    }
  }, 40_000);
});
