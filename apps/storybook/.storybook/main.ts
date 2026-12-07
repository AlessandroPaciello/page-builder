import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

import { findPdsRoot, readThemeGates } from "../../../packages/ui/src/styles/theme-gates.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = findPdsRoot();

const config: StorybookConfig = {
  // I glob vengono dal file di `pds.theme_gates` (Story 1.8), relativi alla root del progetto.
  // La parità con packages/ui/src/stories.smoke.test.tsx la controlla main.test.ts.
  stories: readThemeGates(root).stories.map((glob) => relative(here, join(root, glob)).split(sep).join("/")),
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
