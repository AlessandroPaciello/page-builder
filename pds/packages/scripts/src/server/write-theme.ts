import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { isGenerated } from "../core";
import { dirPrefix, normalizeDir } from "./dirs";

/**
 * Scrittura confinata dei file del tema (Story 2.26): `extract_theme` produce
 * file con path **relativo alla cartella del tema** (`theme.css`,
 * `themes/<g>-<n>.css`, `fonts.css`, `tokens.generated.ts`); qui si scrivono
 * sotto `tokens_dir`. Stesse regole di `write-changes.ts`, ma con la cartella
 * del tema al posto della cartella del componente:
 * - path relativo, a barre `/`, senza `..`/`.`/segmenti vuoti né barre
 *   rovesciate, non un symlink, dentro `tokens_dir` (anche dopo i symlink);
 * - si sovrascrive solo un file che esiste e ha il marker `@generated` di pds;
 *   un file senza marker non si tocca mai (niente file scritti a mano).
 */

function isInside(dir: string, target: string): boolean {
  const rel = relative(dir, target);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

/** Il primo antenato esistente di `path`, risolto dai symlink. */
function realAncestor(path: string): string {
  let current = path;
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) return current;
    current = parent;
  }
  return realpathSync(current);
}

function lstatOrUndefined(path: string): ReturnType<typeof lstatSync> | undefined {
  try {
    return lstatSync(path);
  } catch {
    return undefined;
  }
}

/** Il problema di un path del tema (relativo a `tokensDir`), `undefined` se è dentro la cartella. */
export function themePathProblem(root: string, tokensDir: string, rel: string): string | undefined {
  const dir = normalizeDir(tokensDir);
  if (isAbsolute(rel) || /^[A-Za-z]:/.test(rel) || rel.startsWith("/")) return `path assoluto "${rel}"`;
  if (rel.includes("\\")) return `path con una barra rovesciata "${rel}": i path dei file del tema usano solo "/"`;
  const segments = rel.split("/");
  if (segments.some((segment) => segment === ".." || segment === "." || segment === "")) return `path con segmenti "..", "." o vuoti "${rel}"`;
  const absoluteDir = resolve(root, dir);
  const target = resolve(root, dir, rel);
  if (!isInside(absoluteDir, target)) return `path "${rel}" fuori dalla cartella del tema ${dirPrefix(dir)}`;
  if (lstatOrUndefined(target)?.isSymbolicLink() === true) return `path "${rel}" è un symlink: non si scrive attraverso un link`;
  const realTokens = realAncestor(absoluteDir);
  const realTarget = realAncestor(dirname(target));
  if (realTarget !== realTokens && !isInside(realTokens, realTarget)) return `path "${rel}" esce dalla cartella del tema attraverso un symlink`;
  return undefined;
}

/**
 * Controlla tutti i file e, solo se sono tutti validi, li scrive. I path sono
 * relativi a `tokensDir`; restituisce i path scritti relativi alla root del
 * progetto (`<tokensDir>/<path>`), nell'ordine dato. Lancia un
 * errore che nomina ogni file rifiutato.
 */
export function writeThemeFiles(root: string, tokensDir: string, files: readonly { path: string; content: string }[]): string[] {
  const dir = normalizeDir(tokensDir);
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    const problem = themePathProblem(root, dir, file.path);
    if (problem !== undefined) {
      problems.push(`${file.path}: ${problem}`);
      continue;
    }
    if (seen.has(file.path)) problems.push(`${file.path}: due file sullo stesso path`);
    seen.add(file.path);
    const target = resolve(root, dir, file.path);
    if (existsSync(target) && !isGenerated(readFileSync(target, "utf8"))) {
      problems.push(`${file.path}: il file esiste senza il marker @generated di pds: non si sovrascrive mai`);
    }
  }
  if (problems.length > 0) throw new Error(`Nessun file scritto: file del tema non validi — ${problems.join("; ")}`);

  const written: string[] = [];
  for (const file of files) {
    const target = resolve(root, dir, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content, "utf8");
    written.push(`${dirPrefix(dir)}${file.path}`);
  }
  return written;
}
