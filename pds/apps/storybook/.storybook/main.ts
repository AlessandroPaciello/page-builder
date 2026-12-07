import { existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

import { findPdsRoot, readThemeGates } from "../../../packages/ui/src/styles/theme-gates.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const pdsDir = fileURLToPath(new URL("../../../", import.meta.url));
// Senza `PDS_ROOT`, il primo antenato col campo `pds`: lanciato da qui è `pds/`.
const root = findPdsRoot();
const gates = readThemeGates(root);

const stylesheet = join(root, gates.stylesheet);
if (!existsSync(stylesheet)) throw new Error(`Manca il file ${stylesheet} (chiave stylesheet del file di pds.theme_gates di ${root}).`);

const config: StorybookConfig = {
  // I glob vengono dal file di `pds.theme_gates` (Story 1.8), relativi alla root del progetto.
  // La parità con gli smoke delle story la controlla main.test.ts.
  stories: gates.stories.map((glob) => relative(here, join(root, glob)).split(sep).join("/")),
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: (vite) => ({
    ...vite,
    resolve: {
      ...vite.resolve,
      alias: [
        ...(Array.isArray(vite.resolve?.alias)
          ? vite.resolve.alias
          : Object.entries(vite.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement: replacement as string }))),
        { find: /^@pds\/stylesheet\.css$/, replacement: stylesheet },
      ],
      // Le story di un consumatore stanno fuori da questo workspace e hanno le
      // loro dipendenze: React deve restare una copia sola.
      dedupe: [...(vite.resolve?.dedupe ?? []), "react", "react-dom"],
    },
    server: {
      ...vite.server,
      fs: { ...vite.server?.fs, allow: [...(vite.server?.fs?.allow ?? []), pdsDir, root] },
    },
  }),
};

export default config;
