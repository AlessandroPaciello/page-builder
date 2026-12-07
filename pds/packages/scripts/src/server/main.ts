import { realpathSync, statSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { readPenpotTokenCatalog } from "../penpot/penpot-reader";
import { groupVariants } from "../penpot/group-variants";
import { readComponent } from "../penpot/read-component";
import { PATHS } from "../shared/paths";
import { createPdsServer } from "./server";

/**
 * Entrypoint del server MCP `pds` su stdio (Story 2.24), registrato in
 * `.mcp.json`. È l'unico punto di `src/server` che importa da `src/penpot`
 * (regola `server` del gate): lega l'adattatore vero e la root del progetto
 * (`PDS_ROOT`, altrimenti la root di `pds/`).
 *
 * Lo stdout è il canale del protocollo: qui non si stampa niente. Il processo
 * resta vivo finché il client tiene aperto lo stdin; nessun `process.exit`.
 * Dopo una modifica del nucleo il server va riavviato (`/mcp` → reconnect).
 */

/** `PDS_ROOT` se c'è e non è vuota (cartella assoluta esistente), altrimenti la root di `pds/`. */
function projectRoot(value: string | undefined): string {
  if (value === undefined || value === "") return PATHS.repoRoot;
  if (!isAbsolute(value)) throw new Error(`PDS_ROOT deve essere un percorso assoluto: "${value}"`);
  const root = resolve(value);
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`PDS_ROOT non è una cartella esistente: "${value}"`);
  return root;
}

export async function startPdsServer(): Promise<void> {
  const server = createPdsServer({
    penpot: {
      readComponent: (name) => readComponent(name),
      readTokenCatalog: () => readPenpotTokenCatalog(),
      groupVariants: (component, plan) => groupVariants(component, plan),
    },
    root: projectRoot(process.env.PDS_ROOT),
  });
  await server.connect(new StdioServerTransport());
}

/** Vero solo se questo modulo è l'entry eseguita, mai a un `import` dei test. */
function isDirectInvocation(): boolean {
  if (process.argv[1] === undefined) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
}

if (isDirectInvocation()) {
  startPdsServer().catch((error: unknown) => {
    console.error(`✖ pds: avvio del server MCP fallito — ${error instanceof Error ? error.message : String(error)}`);
    // Il rifiuto rilanciato chiude il processo con un codice d'errore, senza `process.exit`.
    throw error;
  });
}
