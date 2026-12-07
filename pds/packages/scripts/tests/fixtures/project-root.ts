import { PATHS } from "../../src/adapters/project/paths";

/**
 * Il progetto che i gate "sul repo vero" controllano: `PDS_ROOT` quando un
 * consumatore li lancia sul proprio, altrimenti `pds/`.
 */
export const PROJECT_ROOT = process.env.PDS_ROOT || PATHS.repoRoot;
