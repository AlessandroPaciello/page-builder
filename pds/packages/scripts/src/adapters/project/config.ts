import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parsePdsConfig, type PdsConfig } from "../../core";

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function readPackageJson(file: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error: unknown) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    throw new Error(missing ? `Manca il file ${file}.` : `Non si legge ${file}: ${messageOf(error)}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error: unknown) {
    throw new Error(`${file} non è un JSON valido: ${messageOf(error)}`);
  }
}

/** Legge e valida il campo `pds` di `<root>/package.json`. Il file si rilegge a ogni chiamata. */
export function readPdsConfig(root: string): PdsConfig {
  const file = join(root, "package.json");
  return parsePdsConfig(readPackageJson(file), file);
}
