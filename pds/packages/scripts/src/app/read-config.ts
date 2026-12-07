import type { Ports } from "./ports";

/** `read_config`: la root attiva e il suo campo `pds`, come scritto. */
export async function runReadConfig({ project }: Pick<Ports, "project">) {
  return { root: project.root, config: project.readConfig() };
}
