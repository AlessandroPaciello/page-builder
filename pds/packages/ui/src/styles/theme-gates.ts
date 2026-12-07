/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, posix, resolve, win32 } from "node:path";

import { z } from "zod";

/**
 * I valori del consumatore per i gate del tema e per Storybook (Story 1.8): un
 * file JSON indicato da `pds.theme_gates` nel `package.json` della root del
 * progetto. Il tema che i gate controllano è quello di `pds.tokens_dir` della
 * stessa root. Le regole stanno nei gate, qui ci sono solo i valori. Nessun
 * default: un file mancante o non valido è un errore che nomina file e chiave.
 */

/** La soglia più bassa che un consumatore può dichiarare (WCAG 1.4.11). */
const LOWEST_FLOOR = 3;

const kind = (expected: string) => ({
  error: (issue: { readonly input?: unknown }) => (issue.input === undefined ? "manca" : `deve essere ${expected}`),
});

const text = z.string(kind("una stringa")).refine((value) => value.trim() !== "", { error: "non può essere vuota", abort: true });

/** Un percorso (o glob) relativo alla root che non ne esce: le stesse regole del campo `pds`. */
const path = text
  .refine((value) => !posix.isAbsolute(value) && !win32.isAbsolute(value), "deve essere un percorso relativo alla root, non assoluto")
  .refine((value) => !value.split(/[\\/]/).includes(".."), 'non può contenere ".." (uscirebbe dalla root)');

const list = <T extends z.ZodType>(item: T) => z.array(item, kind("una lista"));

const floor = z
  .number(kind("un numero"))
  .min(LOWEST_FLOOR, `non può stare sotto ${LOWEST_FLOOR}:1`)
  .max(21, "non può superare 21:1");

export const ThemeGates = z.strictObject(
  {
    /** Le coppie di ruolo che il tema deve avere. */
    roles: list(text).min(1, "non può essere una lista vuota"),
    /** Le eccezioni al pavimento del testo, per ruolo. */
    contrast_floors: z.record(z.string(), floor, kind("un oggetto")),
    /** Un colore di testo usato su superfici che non sono la sua coppia. */
    contrast_pairs: list(
      z.strictObject({ foreground: text, surfaces: list(text).min(1, "non può essere una lista vuota") }, kind("un oggetto")),
    ),
    /** I file di `themes/` che il tema deve avere. */
    theme_variants: list(text),
    /** Le famiglie che il tema deve usare. */
    font_families: list(text),
    /** I glob delle story, relativi alla root. */
    stories: list(path).min(1, "non può essere una lista vuota"),
    /** Il CSS che Storybook carica in ogni story, relativo alla root. */
    stylesheet: path,
  },
  kind("un oggetto"),
);

export type ThemeGates = z.infer<typeof ThemeGates>;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Legge un JSON; `label` dice nel messaggio di quale file si tratta. */
function readJson(file: string, label: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error: unknown) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    throw new Error(missing ? `Manca ${label} ${file}.` : `Non si legge ${label} ${file}: ${messageOf(error)}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error: unknown) {
    throw new Error(`${label.charAt(0).toUpperCase()}${label.slice(1)} ${file} non è un JSON valido: ${messageOf(error)}`);
  }
}

type PdsField = { readonly theme_gates?: unknown; readonly tokens_dir?: unknown };

function pdsFieldOf(directory: string): PdsField | undefined {
  const file = join(directory, "package.json");
  if (!existsSync(file)) return undefined;
  const manifest = readJson(file, "il file");
  return (manifest as { pds?: PdsField } | null)?.pds ?? undefined;
}

/** `PDS_ROOT` se c'è e non è vuota, altrimenti il primo antenato di `from` con il campo `pds`. */
export function findPdsRoot(from: string = process.cwd(), pdsRoot: string | undefined = process.env.PDS_ROOT): string {
  if (pdsRoot !== undefined && pdsRoot !== "") {
    if (!isAbsolute(pdsRoot)) throw new Error(`PDS_ROOT deve essere un percorso assoluto: "${pdsRoot}"`);
    return resolve(pdsRoot);
  }
  for (let directory = resolve(from); ; directory = dirname(directory)) {
    if (pdsFieldOf(directory) !== undefined) return directory;
    if (dirname(directory) === directory) throw new Error(`Nessun package.json con il campo "pds" sopra ${resolve(from)}.`);
  }
}

/** Una riga per errore, ognuna col nome della chiave. */
function describeIssue(issue: z.core.$ZodIssue): string[] {
  const at = issue.path.map((part) => (typeof part === "number" ? `[${part}]` : `.${String(part)}`)).join("").replace(/^\./, "");
  if (issue.code === "unrecognized_keys") return issue.keys.map((key) => `${at === "" ? "" : `${at}.`}${key}: chiave sconosciuta`);
  return [at === "" ? `il file ${issue.message}` : `${at}: ${issue.message}`];
}

/** Il percorso (relativo alla root) di una chiave del campo `pds`; l'errore nomina file e chiave. */
function pdsPath(root: string, name: keyof PdsField): { readonly value: string; readonly key: string } {
  const manifest = join(root, "package.json");
  if (!existsSync(manifest)) throw new Error(`Manca il file ${manifest}.`);
  const key = `la chiave pds.${name} di ${manifest}`;
  const parsed = path.safeParse(pdsFieldOf(root)?.[name]);
  if (!parsed.success) {
    throw new Error(`Non valida ${key}: ${parsed.error.issues.map((issue) => issue.message).join(", ")}.`);
  }
  return { value: parsed.data, key };
}

/**
 * La cartella del tema indicata da `pds.tokens_dir` nel `package.json` di
 * `root`: i gate leggono da lì il tema dello stesso progetto di cui leggono i
 * valori. Deve contenere `theme.css` e `fonts.css`.
 */
export function readTokensDir(root: string = findPdsRoot()): string {
  const { value, key } = pdsPath(root, "tokens_dir");
  const directory = join(root, value);
  for (const file of ["theme.css", "fonts.css"]) {
    if (!existsSync(join(directory, file))) throw new Error(`Manca il file ${join(directory, file)} (cartella indicata da ${key}).`);
  }
  return directory;
}

/** Legge il file indicato da `pds.theme_gates` nel `package.json` di `root` e lo valida. */
export function readThemeGates(root: string = findPdsRoot()): ThemeGates {
  const manifest = join(root, "package.json");
  const file = join(root, pdsPath(root, "theme_gates").value);
  const parsed = ThemeGates.safeParse(readJson(file, `il file indicato dalla chiave pds.theme_gates di ${manifest}:`));
  if (!parsed.success) {
    const lines = parsed.error.issues.flatMap(describeIssue).map((line) => `- ${line}`);
    throw new Error(`File dei gate del tema non valido: ${file} (da pds.theme_gates):\n${lines.join("\n")}`);
  }
  return parsed.data;
}
