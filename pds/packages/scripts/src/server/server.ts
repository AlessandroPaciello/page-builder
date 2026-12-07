import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import {
  buildOrder,
  componentPaths,
  generateComponent,
  isStopping,
  letturaName,
  planGroupVariants,
  scaleFromThemeCss,
  verifyComponent,
  type CoreInput,
  type GenerateInput,
  type GenerateResult,
  type GroupVariantsPlanner,
  type GroupVariantsResult,
  type Lettura,
  type Registries,
  type TokenType,
} from "../core";
import { baseCatalog, extractTheme } from "../shared/extract-theme";
import { generateTheme, type ThemeCatalog } from "../shared/theme-generator";
import { tokensFromCss } from "../shared/tokens-from-css";
import { readPdsConfig, type PdsConfig } from "./config";
import { loadRegistries } from "./contracts";
import { normalizeDir } from "./dirs";
import { generatedComponents } from "./generated-files";
import { TOOLS } from "./tools";
import { writeChanges } from "./write-changes";
import { writeThemeFiles } from "./write-theme";

/**
 * Il server MCP `pds` (Story 2.24): l'unico guscio sopra il nucleo puro.
 *
 * - Penpot arriva per iniezione (`penpot`): questo modulo non importa da
 *   `src/penpot` (regola `server` del gate); solo `main.ts` lega l'adattatore
 *   vero.
 * - Nessuno stato: ogni chiamata rilegge il catalogo token (da cui
 *   `tokenTypeOf` e `scale`) e i componenti.
 * - I percorsi e la convenzione di import vengono dal campo `pds`
 *   (`config.ts`), riletto a ogni chiamata di chi ne ha bisogno, prima di Penpot: una configurazione errata ferma
 *   lo strumento senza scrivere.
 * - Contratti, sezioni e assi di rendering vengono dal pacchetto indicato dal
 *   campo `pds` (`contracts.ts`), caricato prima di Penpot da chi li usa.
 * - Mai su Penpot, tranne `group_variants`: l'adattatore espone solo letture e
 *   l'unica scrittura su Penpot, che passa dal piano del nucleo
 *   (`planGroupVariants`) prima di toccare il file. Gli esiti del nucleo
 *   tornano così come sono.
 * - Scrive su disco solo `generate_component`, solo i `Change` del nucleo e solo
 *   nella cartella del componente (`write-changes.ts`).
 * - Ogni errore (adattatore, nucleo, scrittura) è un risultato `isError` con
 *   il messaggio; l'ingresso non valido lo rifiuta lo schema zod dell'SDK,
 *   sempre come `isError`.
 */

/** Le letture di Penpot di cui il server ha bisogno, e l'unica scrittura (`group_variants`). */
export interface PenpotAdapter {
  readonly readComponent: (name: string) => Promise<Lettura>;
  readonly readTokenCatalog: () => Promise<ThemeCatalog>;
  /** Legge le celle, valida col piano del nucleo e solo allora scrive: `write: false` non tocca Penpot. */
  readonly groupVariants: (component: string, plan: GroupVariantsPlanner) => Promise<GroupVariantsResult>;
}

export interface PdsServerOptions {
  readonly penpot: PenpotAdapter;
  /** La root del progetto: i path dei `Change` sono relativi a questa, e il suo `package.json` ha il campo `pds`. */
  readonly root: string;
  /** Seam dei test: i registri, scritti a mano. Quelli assenti si caricano dal pacchetto dei contratti. */
  readonly contracts?: Registries["contracts"];
  readonly sections?: Registries["sections"];
  readonly renderingAxes?: Registries["renderingAxes"];
  /** Seam dei test: il generatore del nucleo; di default `generateComponent`. */
  readonly generate?: (lettura: Lettura, input: GenerateInput) => GenerateResult;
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

function readIfExists(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, "utf8") : undefined;
}

/** Il default di Tailwind (`tailwindcss/theme.css` installato), anteposto al seme da `tokens_from_css`. */
const require = createRequire(import.meta.url);

function readTailwindDefaultCss(): string {
  return readFileSync(require.resolve("tailwindcss/theme.css"), "utf8");
}

/** `tokenTypeOf` e `scale` dal catalogo token: si rileggono a ogni chiamata. Solo la base (le varianti ripetono i nomi). */
function coreContext(catalog: ThemeCatalog, registries: Registries): CoreInput {
  const base = baseCatalog(catalog);
  const types = new Map<string, TokenType>();
  for (const set of base.sets) for (const token of set.tokens) types.set(token.name, token.type);
  return {
    tokenTypeOf: (tokenName) => types.get(tokenName),
    scale: scaleFromThemeCss(generateTheme(base).css),
    ...registries,
  };
}

export function createPdsServer(options: PdsServerOptions): McpServer {
  const { penpot, root, contracts, sections, renderingAxes } = options;
  const generate = options.generate ?? generateComponent;
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  /** I registri di questa chiamata; con i tre seam non si legge né la configurazione né il pacchetto. */
  const registriesOf = async (config?: PdsConfig): Promise<Registries> => {
    if (contracts !== undefined && sections !== undefined && renderingAxes !== undefined) return { contracts, sections, renderingAxes };
    const loaded = await loadRegistries(root, config ?? readPdsConfig(root));
    return {
      contracts: contracts ?? loaded.contracts,
      sections: sections ?? loaded.sections,
      renderingAxes: renderingAxes ?? loaded.renderingAxes,
    };
  };
  const context = async (registries: Registries): Promise<CoreInput> => coreContext(await penpot.readTokenCatalog(), registries);
  const existing = (componentsDir: string, name: string) => {
    const paths = componentPaths(componentsDir, name);
    const tsx = readIfExists(join(root, paths.tsx));
    const styles = readIfExists(join(root, paths.styles));
    const stories = readIfExists(join(root, paths.stories));
    return {
      ...(tsx === undefined ? {} : { existingTsx: tsx }),
      ...(styles === undefined ? {} : { existingStyles: styles }),
      ...(stories === undefined ? {} : { existingStories: stories }),
    };
  };

  server.registerTool(
    "read_config",
    { description: TOOLS.read_config.description, outputSchema: TOOLS.read_config.output, annotations: { readOnlyHint: true } },
    guarded(async () => ({ root, config: readPdsConfig(root) })),
  );

  server.registerTool(
    "describe_component",
    { description: TOOLS.describe_component.description, inputSchema: TOOLS.describe_component.input, outputSchema: TOOLS.describe_component.output },
    guarded(async ({ name }) => await penpot.readComponent(name)),
  );

  server.registerTool(
    "verify_component",
    { description: TOOLS.verify_component.description, inputSchema: TOOLS.verify_component.input, outputSchema: TOOLS.verify_component.output },
    guarded(async ({ name }) => {
      const config = readPdsConfig(root);
      const componentsDir = normalizeDir(config.ui_components_dir);
      const registries = await registriesOf(config);
      const lettura = await penpot.readComponent(name);
      const input = await context(registries);
      const { existingTsx } = existing(componentsDir, letturaName(lettura, registries.contracts, registries.sections));
      return { findings: verifyComponent(lettura, { ...input, ...(existingTsx === undefined ? {} : { existingTsx }) }) };
    }),
  );

  server.registerTool(
    "build_order",
    { description: TOOLS.build_order.description, inputSchema: TOOLS.build_order.input, outputSchema: TOOLS.build_order.output },
    guarded(async ({ names }) => {
      const config = readPdsConfig(root);
      const componentsDir = normalizeDir(config.ui_components_dir);
      const registries = await registriesOf(config);
      const letture: Lettura[] = [];
      for (const name of names) letture.push(await penpot.readComponent(name));
      const result = buildOrder(letture, generatedComponents(root, componentsDir), registries.contracts, registries.sections);
      return { order: result.order, findings: result.findings };
    }),
  );

  server.registerTool(
    "generate_component",
    { description: TOOLS.generate_component.description, inputSchema: TOOLS.generate_component.input, outputSchema: TOOLS.generate_component.output },
    guarded(async ({ name }) => {
      const config = readPdsConfig(root);
      const componentsDir = normalizeDir(config.ui_components_dir);
      const imports = { cn: config.cn_import, variants: config.variants_import, storyTypes: config.story_types_import };
      const registries = await registriesOf(config);
      const lettura = await penpot.readComponent(name);
      const input = await context(registries);
      const component = letturaName(lettura, registries.contracts, registries.sections);
      const result = generate(lettura, { ...input, ...existing(componentsDir, component), componentsDir, imports, generated: generatedComponents(root, componentsDir) });
      // Con un blocco o una domanda aperta non si scrive niente, qualunque cosa contengano i `changes`.
      const written = result.findings.some(isStopping) ? [] : writeChanges(root, componentsDir, component, result.changes);
      return { changes: result.changes, findings: result.findings, suggestions: result.suggestions, written };
    }),
  );

  server.registerTool("tokens_from_css", { description: TOOLS.tokens_from_css.description, inputSchema: TOOLS.tokens_from_css.input, outputSchema: TOOLS.tokens_from_css.output }, guarded(async ({ css }) => {
    const { sets, themes, warnings } = tokensFromCss(readTailwindDefaultCss(), css);
    return { sets, themes, warnings };
  }));

  server.registerTool(
    "extract_theme",
    { description: TOOLS.extract_theme.description, inputSchema: TOOLS.extract_theme.input, outputSchema: TOOLS.extract_theme.output },
    guarded(async ({ fonts }) => {
      const { tokens_dir } = readPdsConfig(root);
      const catalog = await penpot.readTokenCatalog();
      const result = extractTheme(catalog, { fonts });
      const written = writeThemeFiles(root, tokens_dir, result.files);
      return { written, packages: result.packages };
    }),
  );

  server.registerTool(
    "group_variants",
    { description: TOOLS.group_variants.description, inputSchema: TOOLS.group_variants.input, outputSchema: TOOLS.group_variants.output },
    guarded(async ({ component }) => {
      const registries = await registriesOf();
      return await penpot.groupVariants(component, (reading) => planGroupVariants(reading, registries));
    }),
  );

  return server;
}
