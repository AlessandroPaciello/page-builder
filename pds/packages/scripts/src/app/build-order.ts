import { buildOrder, normalizeDir, type Lettura } from "../core";
import type { Ports } from "./ports";

/** `build_order`: legge i componenti uno alla volta e li ordina; i già generati vengono dal progetto. */
export async function runBuildOrder({ penpot, project, contracts }: Ports, { names }: { readonly names: readonly string[] }) {
  const config = project.readConfig();
  const componentsDir = normalizeDir(config.ui_components_dir);
  const registries = await contracts.load(config);
  const letture: Lettura[] = [];
  for (const name of names) letture.push(await penpot.readComponent(name));
  const result = buildOrder(letture, project.generatedComponents(componentsDir), registries.contracts, registries.sections);
  return { order: result.order, findings: result.findings };
}
