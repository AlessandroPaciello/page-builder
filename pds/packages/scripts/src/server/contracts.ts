import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type { Registries } from "../core";
import type { PdsConfig } from "./config";
import { normalizeDir } from "./dirs";

/**
 * L'unico punto che carica i registri del progetto: il pacchetto in
 * `<root>/<contracts_dir>`, di nome `contracts_package`, importato dalla voce
 * `"."` dei suoi `exports`. Gli export richiesti sono una convenzione del
 * nucleo. Nessun default: un problema è un errore che nomina la chiave o
 * l'export.
 *
 * Node tiene in cache i moduli importati: dopo una modifica dei contratti
 * serve il reconnect del server.
 */

/** Export del pacchetto → campo di `Registries`. */
const EXPORTS = {
  COMPONENT_CONTRACTS: "contracts",
  SECTION_DEFINITIONS: "sections",
  RENDERING_AXES: "renderingAxes",
} as const satisfies Record<string, keyof Registries>;

type Source = Pick<PdsConfig, "contracts_dir" | "contracts_package">;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Il file di una voce di `exports`: una stringa, un elenco di alternative o le condizioni valide per un `import` di Node. */
function targetOf(entry: unknown): string | undefined {
  if (typeof entry === "string") return entry;
  if (Array.isArray(entry)) return entry.map(targetOf).find((target) => target !== undefined);
  if (!isObject(entry)) return undefined;
  for (const [condition, value] of Object.entries(entry)) {
    if (condition !== "import" && condition !== "node" && condition !== "default") continue;
    const target = targetOf(value);
    if (target !== undefined) return target;
  }
  return undefined;
}

/** La voce `"."` di `exports`, anche nelle forme brevi (stringa o sole condizioni). */
function rootExport(exports: unknown): string | undefined {
  const subpaths = isObject(exports) && Object.keys(exports).some((key) => key.startsWith("."));
  return targetOf(subpaths ? exports["."] : exports);
}

export async function loadRegistries(root: string, config: Source): Promise<Registries> {
  const dir = resolve(root, normalizeDir(config.contracts_dir));
  const file = join(dir, "package.json");
  let manifest: unknown;
  try {
    manifest = JSON.parse(readFileSync(file, "utf8"));
  } catch (error: unknown) {
    throw new Error(`contracts_dir "${config.contracts_dir}": non si legge ${file} (${messageOf(error)}).`);
  }
  const { name, exports } = isObject(manifest) ? manifest : {};
  if (name !== config.contracts_package) {
    throw new Error(`contracts_package è "${config.contracts_package}", ma il pacchetto in ${dir} (contracts_dir) si chiama "${String(name)}".`);
  }

  const failed = `Il pacchetto "${config.contracts_package}" (${dir}) non si importa`;
  const target = rootExport(exports);
  if (target === undefined) throw new Error(`${failed}: il suo package.json non ha una voce "." in "exports".`);
  let module: Record<string, unknown>;
  try {
    module = (await import(pathToFileURL(resolve(dir, target)).href)) as Record<string, unknown>;
  } catch (error: unknown) {
    throw new Error(`${failed}: ${messageOf(error)}`);
  }

  const missing = Object.keys(EXPORTS).filter((key) => !isObject(module[key]));
  if (missing.length > 0) {
    throw new Error(`Il pacchetto "${config.contracts_package}" (${dir}) non esporta ${missing.join(", ")}: ogni export richiesto è un oggetto.`);
  }
  return Object.fromEntries(Object.entries(EXPORTS).map(([key, field]) => [field, module[key]])) as unknown as Registries;
}
