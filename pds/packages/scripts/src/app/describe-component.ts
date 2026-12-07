import type { Ports } from "./ports";

/** `describe_component`: la `Lettura` di Penpot, così com'è. Non usa la configurazione. */
export async function runDescribeComponent({ penpot }: Pick<Ports, "penpot">, { name }: { readonly name: string }) {
  return await penpot.readComponent(name);
}
