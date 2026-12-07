import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { componentPaths, generatedFileFinding, isGenerated, normalizeDir, type Finding, type PdsConfig } from "../../core";

/**
 * La scansione del disco dei file `@generated`; la regola che li giudica è in
 * `core/generated-files.ts`.
 */

/** Cartelle mai scansionate: dipendenze e output di build. */
const SKIPPED_DIRS = new Set(["node_modules", "dist", ".next", "storybook-static"]);

const SOURCE = /\.(ts|tsx|css)$/;

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    // I symlink non si seguono: una cartella collegata è già scansionata dov'è davvero.
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) walk(join(dir, entry.name), out);
    } else if (entry.isFile() && SOURCE.test(entry.name)) out.push(join(dir, entry.name));
  }
}

/** I `.ts`/`.tsx`/`.css` delle radici `scanDirs` sotto `root`, in ordine e senza doppioni (radici sovrapposte). */
export function sourceFilesOf(root: string, scanDirs: readonly string[]): string[] {
  const out: string[] = [];
  for (const scanDir of scanDirs) {
    const dir = join(root, normalizeDir(scanDir));
    if (existsSync(dir)) walk(dir, out);
  }
  return [...new Set(out)].sort();
}

const slash = (path: string): string => path.split(sep).join("/");

/** Blocchi (hash che non torna) e avvisi (versione diversa) dei file `@generated` di `root`. */
export function checkGeneratedFiles(root: string, config: Pick<PdsConfig, "scan_dirs" | "tokens_dir">): Finding[] {
  const findings: Finding[] = [];
  for (const file of sourceFilesOf(root, config.scan_dirs)) {
    const finding = generatedFileFinding(slash(relative(root, file)), readFileSync(file, "utf8"), config);
    if (finding !== undefined) findings.push(finding);
  }
  return findings;
}

/** I componenti già generati: le cartelle di `componentsDir` con un `<Comp>.styles.ts` che ha il marker. */
export function generatedComponents(root: string, componentsDir: string): string[] {
  const dir = normalizeDir(componentsDir);
  const domains = join(root, dir);
  if (!existsSync(domains)) return [];
  return readdirSync(domains, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => {
      const styles = join(root, componentPaths(dir, name).styles);
      return existsSync(styles) && isGenerated(readFileSync(styles, "utf8"));
    })
    .sort();
}
