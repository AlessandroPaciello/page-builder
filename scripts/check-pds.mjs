#!/usr/bin/env node
/**
 * Ferma i comandi di page-builder che leggono `pds/` (consumato con `link:`)
 * quando `pds/` non è installato o compilato: il `pnpm install` della root non
 * lo installa e turbo non sa che va compilato prima. Controlla solo che i file
 * esistano; un `dist` vecchio non si vede qui (gli script di root ricompilano
 * sempre `pds/` prima di partire). Zero dipendenze.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const REQUIRED = [
  "pds/node_modules",
  "pds/packages/tokens/node_modules",
  "pds/packages/tokens/dist/index.js",
  "pds/packages/tokens/dist/index.d.ts",
  "pds/packages/ui/node_modules",
  "pds/packages/scripts/node_modules",
  "pds/apps/storybook/node_modules",
];

const root = new URL("../", import.meta.url);
const missing = REQUIRED.filter((path) => !existsSync(fileURLToPath(new URL(path, root))));

if (missing.length > 0) {
  console.error(`\n✖ pds/ non è installato o compilato. Manca: ${missing.join(", ")}`);
  console.error("  Esegui `pnpm pds:build` dalla root del repo e rilancia.\n");
  process.exit(1);
}
