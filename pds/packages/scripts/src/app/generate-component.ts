import { coreContext, generateComponent, isStopping, letturaName, normalizeDir, type GenerateInput, type GenerateResult, type Lettura } from "../core";
import type { Ports } from "./ports";

/** Il generatore del nucleo; il parametro è il seam dei test. */
export type Generator = (lettura: Lettura, input: GenerateInput) => GenerateResult;

/** `generate_component`: l'unico caso d'uso che scrive i componenti. */
export async function runGenerateComponent(
  { penpot, project, contracts }: Ports,
  { name }: { readonly name: string },
  generate: Generator = generateComponent,
) {
  const config = project.readConfig();
  const componentsDir = normalizeDir(config.ui_components_dir);
  const imports = { cn: config.cn_import, variants: config.variants_import, storyTypes: config.story_types_import };
  const registries = await contracts.load(config);
  const lettura = await penpot.readComponent(name);
  const input = coreContext(await penpot.readTokenCatalog(), registries);
  const component = letturaName(lettura, registries.contracts, registries.sections);
  const result = generate(lettura, { ...input, ...project.componentFiles(componentsDir, component), componentsDir, imports, generated: project.generatedComponents(componentsDir) });
  // Con un blocco o una domanda aperta non si scrive niente, qualunque cosa contengano i `changes`.
  const written = result.findings.some(isStopping) ? [] : project.writeChanges(componentsDir, component, result.changes);
  return { changes: result.changes, findings: result.findings, suggestions: result.suggestions, written };
}
