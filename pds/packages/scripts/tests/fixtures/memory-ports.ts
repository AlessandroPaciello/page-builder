import type { ComponentFiles, Ports } from "../../src/app/ports";
import { groupVariantsResult, type Change, type Lettura, type PdsConfig, type Registries, type ThemeCatalog, type VariantCellsReading } from "../../src/core";
import { badgeLettura, CHIP_CELLS, REGISTRIES, SCALE, shopCardLettura, variantReading } from "./components";
import { PDS_CONFIG } from "./pds-config";

/**
 * Le porte dei casi d'uso in memoria: niente disco, rete né server MCP.
 * `calls` registra ogni accesso, in ordine.
 */

export const MEMORY_ROOT = "/progetto";

/** I token usati dalle fixture; la spaziatura dà la stessa scala di `SCALE`. */
export const MEMORY_CATALOG: ThemeCatalog = {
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

export interface MemoryOptions {
  /** Un `Error` è una configurazione errata: `readConfig` lo lancia. */
  readonly config?: PdsConfig | Error;
  /** Un `Error` è un pacchetto dei contratti che non si carica. */
  readonly registries?: Registries | Error;
  readonly letture?: Readonly<Record<string, Lettura>>;
  readonly catalog?: ThemeCatalog;
  /** Per nome di componente. */
  readonly files?: Readonly<Record<string, ComponentFiles>>;
  readonly generated?: readonly string[];
  readonly variants?: Readonly<Record<string, VariantCellsReading>>;
  readonly tailwindCss?: string;
}

export interface MemoryPorts extends Ports {
  readonly calls: string[];
  /** Ogni scrittura chiesta al progetto o a Penpot. */
  readonly writes: {
    readonly changes: { componentsDir: string; name: string; changes: readonly Change[] }[];
    readonly theme: { tokensDir: string; files: readonly { path: string; content: string }[] }[];
    readonly penpot: string[];
  };
}

export function memoryPorts(options: MemoryOptions = {}): MemoryPorts {
  const {
    config = PDS_CONFIG,
    registries = REGISTRIES,
    letture = { badge: badgeLettura(), "shop-card": shopCardLettura() },
    catalog = MEMORY_CATALOG,
    files = {},
    generated = [],
    variants = { chip: variantReading("chip", CHIP_CELLS) },
    tailwindCss = "@theme default {\n  --color-neutral-900: #171717;\n}\n",
  } = options;
  const calls: string[] = [];
  const writes: MemoryPorts["writes"] = { changes: [], theme: [], penpot: [] };

  return {
    calls,
    writes,
    penpot: {
      readComponent: async (name) => {
        calls.push(`penpot.readComponent ${name}`);
        const lettura = letture[name];
        if (lettura === undefined) throw new Error(`Nessun componente "${name}" in Penpot.`);
        return structuredClone(lettura);
      },
      readTokenCatalog: async () => {
        calls.push("penpot.readTokenCatalog");
        return structuredClone(catalog);
      },
      groupVariants: async (component, plan) => {
        calls.push(`penpot.groupVariants ${component}`);
        const decision = plan(variants[component] ?? { component, boards: [], available: [] });
        if (decision.write) writes.penpot.push(component);
        return groupVariantsResult(decision);
      },
    },
    project: {
      root: MEMORY_ROOT,
      readConfig: () => {
        calls.push("project.readConfig");
        if (config instanceof Error) throw config;
        return config;
      },
      componentFiles: (componentsDir, name) => {
        calls.push(`project.componentFiles ${componentsDir} ${name}`);
        return files[name] ?? {};
      },
      generatedComponents: (componentsDir) => {
        calls.push(`project.generatedComponents ${componentsDir}`);
        return [...generated];
      },
      writeChanges: (componentsDir, name, changes) => {
        calls.push(`project.writeChanges ${componentsDir} ${name}`);
        writes.changes.push({ componentsDir, name, changes });
        return changes.map((change) => change.path);
      },
      writeThemeFiles: (tokensDir, themeFiles) => {
        calls.push(`project.writeThemeFiles ${tokensDir}`);
        writes.theme.push({ tokensDir, files: themeFiles });
        return themeFiles.map((file) => `${tokensDir}/${file.path}`);
      },
      tailwindThemeCss: () => {
        calls.push("project.tailwindThemeCss");
        return tailwindCss;
      },
    },
    contracts: {
      load: async () => {
        calls.push("contracts.load");
        if (registries instanceof Error) throw registries;
        return registries;
      },
    },
  };
}
