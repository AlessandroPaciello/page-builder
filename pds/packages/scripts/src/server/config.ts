import { readFileSync } from "node:fs";
import { join, posix, win32 } from "node:path";

import { z } from "zod";

/**
 * La configurazione di pds: il campo `pds` del `package.json` della root del
 * progetto (Story 1.3), unica fonte per skill e server. Nessun default: una
 * chiave mancante, sconosciuta o con un valore errato è un errore che la
 * nomina. Il file si rilegge a ogni lettura.
 */

const kind = (expected: string) => ({
  error: (issue: { readonly input?: unknown }) => (issue.input === undefined ? "manca" : `deve essere ${expected}`),
});

const text = z.string(kind("una stringa")).refine((value) => value.trim() !== "", { error: "non può essere vuota", abort: true });

/** Un percorso relativo alla root che non ne esce. Il valore resta com'è scritto. */
const path = text
  .refine((value) => !posix.isAbsolute(value) && !win32.isAbsolute(value), "deve essere un percorso relativo alla root, non assoluto")
  .refine((value) => !value.split(/[\\/]/).includes(".."), 'non può contenere ".." (uscirebbe dalla root)');

export const PdsConfig = z.strictObject(
  {
    tokens_dir: path,
    ui_components_dir: path,
    contracts_dir: path,
    scan_dirs: z.array(path, kind("una lista di percorsi")).min(1, "non può essere una lista vuota"),
    contracts_package: text,
    tokens_package: text,
    ui_package: text,
    storybook_command: text,
    // Specifier, non percorsi: un relativo con ".." è legittimo.
    cn_import: text,
    variants_import: text,
    story_types_import: text,
    // Il file dei valori dei gate del tema e di Storybook (Story 1.8).
    theme_gates: path,
    a11y_baseline: path.optional(),
  },
  kind("un oggetto"),
);

export type PdsConfig = z.infer<typeof PdsConfig>;

/** Una riga per errore, ognuna col nome della chiave. */
function describeIssue(issue: z.core.$ZodIssue): string[] {
  if (issue.code === "unrecognized_keys") return issue.keys.map((key) => `${key}: chiave sconosciuta`);
  const [key, ...rest] = issue.path;
  if (key === undefined) return [`il campo ${issue.message}`];
  return [`${String(key)}${rest.map((index) => `[${String(index)}]`).join("")}: ${issue.message}`];
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function readPackageJson(file: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error: unknown) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    throw new Error(missing ? `Manca il file ${file}.` : `Non si legge ${file}: ${messageOf(error)}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error: unknown) {
    throw new Error(`${file} non è un JSON valido: ${messageOf(error)}`);
  }
}

/** Legge e valida il campo `pds` di `<root>/package.json`; lancia un errore con tutte le chiavi errate. */
export function readPdsConfig(root: string): PdsConfig {
  const file = join(root, "package.json");
  const manifest = readPackageJson(file);
  const field = typeof manifest === "object" && manifest !== null ? (manifest as { pds?: unknown }).pds : undefined;
  if (field === undefined) throw new Error(`Manca il campo "pds" in ${file}.`);
  const parsed = PdsConfig.safeParse(field);
  if (!parsed.success) {
    const lines = parsed.error.issues.flatMap(describeIssue).map((line) => `- ${line}`);
    throw new Error(`Campo "pds" non valido in ${file}:\n${lines.join("\n")}`);
  }
  return parsed.data;
}
