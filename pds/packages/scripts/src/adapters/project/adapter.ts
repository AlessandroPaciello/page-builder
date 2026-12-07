import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { ContractsPort, ProjectPort } from "../../app/ports";
import { componentPaths } from "../../core";
import { readPdsConfig } from "./config";
import { loadRegistries } from "./contracts";
import { generatedComponents } from "./generated-files";
import { readTailwindDefaultCss } from "./tailwind";
import { writeChanges } from "./write-changes";
import { writeThemeFiles } from "./write-theme";

/** Le porte progetto e contratti sul disco, legate a una root. */

function readIfExists(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, "utf8") : undefined;
}

export function createProjectAdapter(root: string): ProjectPort {
  return {
    root,
    readConfig: () => readPdsConfig(root),
    componentFiles: (componentsDir, name) => {
      const paths = componentPaths(componentsDir, name);
      const tsx = readIfExists(join(root, paths.tsx));
      const styles = readIfExists(join(root, paths.styles));
      const stories = readIfExists(join(root, paths.stories));
      return {
        ...(tsx === undefined ? {} : { existingTsx: tsx }),
        ...(styles === undefined ? {} : { existingStyles: styles }),
        ...(stories === undefined ? {} : { existingStories: stories }),
      };
    },
    generatedComponents: (componentsDir) => generatedComponents(root, componentsDir),
    writeChanges: (componentsDir, name, changes) => writeChanges(root, componentsDir, name, changes),
    writeThemeFiles: (tokensDir, files) => writeThemeFiles(root, tokensDir, files),
    tailwindThemeCss: readTailwindDefaultCss,
  };
}

export function createContractsAdapter(root: string): ContractsPort {
  return { load: (config) => loadRegistries(root, config) };
}
