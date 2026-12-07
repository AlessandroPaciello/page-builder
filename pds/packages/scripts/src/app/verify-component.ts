import { coreContext, letturaName, normalizeDir, verifyComponent } from "../core";
import type { Ports } from "./ports";

/** `verify_component`: configurazione e contratti prima di Penpot; il TSX esistente si legge dal progetto. */
export async function runVerifyComponent({ penpot, project, contracts }: Ports, { name }: { readonly name: string }) {
  const config = project.readConfig();
  const componentsDir = normalizeDir(config.ui_components_dir);
  const registries = await contracts.load(config);
  const lettura = await penpot.readComponent(name);
  const input = coreContext(await penpot.readTokenCatalog(), registries);
  const { existingTsx } = project.componentFiles(componentsDir, letturaName(lettura, registries.contracts, registries.sections));
  return { findings: verifyComponent(lettura, { ...input, ...(existingTsx === undefined ? {} : { existingTsx }) }) };
}
