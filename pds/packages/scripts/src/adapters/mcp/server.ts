import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { runBuildOrder } from "../../app/build-order";
import { runDescribeComponent } from "../../app/describe-component";
import { runExtractTheme } from "../../app/extract-theme";
import { runGenerateComponent, type Generator } from "../../app/generate-component";
import { runGroupVariants } from "../../app/group-variants";
import type { Ports } from "../../app/ports";
import { runReadConfig } from "../../app/read-config";
import { runTokensFromCss } from "../../app/tokens-from-css";
import { runVerifyComponent } from "../../app/verify-component";
import { TOOLS } from "./tools";

/**
 * Il server MCP `pds` (Story 2.24): registra gli otto strumenti e collega
 * ognuno al suo caso d'uso (`src/app`).
 *
 * - Le porte arrivano per iniezione: questo modulo non importa gli altri
 *   adattatori (regola `adapters` del gate); li lega solo `main.ts`.
 * - Nessuno stato: ogni chiamata rilegge ciò che le serve.
 * - Ogni errore (adattatore, nucleo, scrittura) è un risultato `isError` con
 *   il messaggio; l'ingresso non valido lo rifiuta lo schema zod dell'SDK,
 *   sempre come `isError`.
 */

export interface PdsServerOptions extends Ports {
  /** Seam dei test: il generatore del nucleo; di default `generateComponent`. */
  readonly generate?: Generator;
}

export const SERVER_NAME = "pds";
export const SERVER_VERSION = "0.0.0";

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function ok(structured: Record<string, unknown>): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(structured, null, 2) }], structuredContent: structured };
}

function fail(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

/** Un handler che non lancia mai: un errore diventa `isError` col messaggio. */
function guarded<A>(handler: (args: A) => Promise<Record<string, unknown>>): (args: A) => Promise<CallToolResult> {
  return async (args) => {
    try {
      return ok(await handler(args));
    } catch (error: unknown) {
      return fail(messageOf(error));
    }
  };
}

export function createPdsServer(options: PdsServerOptions): McpServer {
  const { generate, ...ports } = options;
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  server.registerTool(
    "read_config",
    { description: TOOLS.read_config.description, outputSchema: TOOLS.read_config.output, annotations: { readOnlyHint: true } },
    guarded(async () => await runReadConfig(ports)),
  );

  server.registerTool(
    "describe_component",
    { description: TOOLS.describe_component.description, inputSchema: TOOLS.describe_component.input, outputSchema: TOOLS.describe_component.output },
    guarded(async (args) => await runDescribeComponent(ports, args)),
  );

  server.registerTool(
    "verify_component",
    { description: TOOLS.verify_component.description, inputSchema: TOOLS.verify_component.input, outputSchema: TOOLS.verify_component.output },
    guarded(async (args) => await runVerifyComponent(ports, args)),
  );

  server.registerTool(
    "build_order",
    { description: TOOLS.build_order.description, inputSchema: TOOLS.build_order.input, outputSchema: TOOLS.build_order.output },
    guarded(async (args) => await runBuildOrder(ports, args)),
  );

  server.registerTool(
    "generate_component",
    { description: TOOLS.generate_component.description, inputSchema: TOOLS.generate_component.input, outputSchema: TOOLS.generate_component.output },
    guarded(async (args) => await runGenerateComponent(ports, args, generate)),
  );

  server.registerTool(
    "tokens_from_css",
    { description: TOOLS.tokens_from_css.description, inputSchema: TOOLS.tokens_from_css.input, outputSchema: TOOLS.tokens_from_css.output },
    guarded(async (args) => await runTokensFromCss(ports, args)),
  );

  server.registerTool(
    "extract_theme",
    { description: TOOLS.extract_theme.description, inputSchema: TOOLS.extract_theme.input, outputSchema: TOOLS.extract_theme.output },
    guarded(async (args) => await runExtractTheme(ports, args)),
  );

  server.registerTool(
    "group_variants",
    { description: TOOLS.group_variants.description, inputSchema: TOOLS.group_variants.input, outputSchema: TOOLS.group_variants.output },
    guarded(async (args) => await runGroupVariants(ports, args)),
  );

  return server;
}
