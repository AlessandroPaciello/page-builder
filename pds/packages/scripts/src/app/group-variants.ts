import { planGroupVariants } from "../core";
import type { Ports } from "./ports";

/** `group_variants`: i contratti prima di Penpot; il piano del nucleo decide se scrivere. */
export async function runGroupVariants({ penpot, project, contracts }: Ports, { component }: { readonly component: string }) {
  const registries = await contracts.load(project.readConfig());
  return await penpot.groupVariants(component, (reading) => planGroupVariants(reading, registries));
}
