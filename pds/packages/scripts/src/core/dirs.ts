import { normalize } from "node:path/posix";

/**
 * L'unica normalizzazione delle cartelle del campo `pds`: la applica chi le usa
 * (`read_config` le restituisce come scritte). `./a/b/` e `a\b` valgono `a/b`
 * (`config.ts` tratta `\` come separatore); la root stessa (`.`) è la stringa vuota.
 */
export function normalizeDir(dir: string): string {
  const normalized = normalize(dir.replaceAll("\\", "/")).replace(/\/+$/, "");
  return normalized === "." ? "" : normalized;
}

/** Il prefisso dei path che stanno dentro `dir` (già normalizzata): con la barra, così `tema-x` è fuori da `tema`. */
export function dirPrefix(dir: string): string {
  return dir === "" ? "" : `${dir}/`;
}
