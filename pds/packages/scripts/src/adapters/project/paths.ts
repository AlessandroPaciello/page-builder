import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Unico modulo che calcola un path da `import.meta.url` (Story 2.18): uno
 * spostamento del codice si aggiorna qui, e `tests/adapters/project/paths.test.ts` fallisce
 * nominando la chiave che punta a un file inesistente. I percorsi del progetto
 * su cui lavora la pipeline non stanno qui: vengono dal campo `pds` del
 * `package.json` della root del progetto (`config.ts`).
 */

/** La radice di questo package: il file è in `src/adapters/project/`. */
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export const PATHS = {
  packageRoot,
  /** Radice di `pds/`: la root di default del server. */
  repoRoot: dirname(dirname(packageRoot)),
} as const;

export type PathKey = keyof typeof PATHS;
