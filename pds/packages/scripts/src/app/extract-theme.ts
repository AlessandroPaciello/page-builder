import { extractTheme } from "../core";
import type { Ports } from "./ports";

/** `extract_theme`: la configurazione prima di Penpot, poi i file del tema in `tokens_dir`. */
export async function runExtractTheme({ penpot, project }: Pick<Ports, "penpot" | "project">, { fonts }: NonNullable<Parameters<typeof extractTheme>[1]>) {
  const { tokens_dir } = project.readConfig();
  const catalog = await penpot.readTokenCatalog();
  const result = extractTheme(catalog, { fonts });
  const written = project.writeThemeFiles(tokens_dir, result.files);
  return { written, packages: result.packages };
}
