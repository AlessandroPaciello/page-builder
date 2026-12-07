#!/usr/bin/env node
/**
 * Check di confine bloccante per @penpot-ds/scripts (Story 2.4, esteso nella
 * Story 2.19).
 *
 * `scripts` legge Penpot via MCP e SCRIVE i file generati di
 * @penpot-ds/tokens. Regole di package, su tutto `src/`:
 * - vietati gli import di `@app/*`, `@app/contracts` compreso: il pacchetto
 *   dei contratti arriva dal campo `pds` e lo carica
 *   `src/adapters/project/contracts.ts`;
 * - vietati `@penpot-ds/ui` e qualunque accesso ad `apps/*`;
 * - vietati gli import relativi che escono dalla radice del package
 *   (`../../ui/src/y` raggiungerebbe `@penpot-ds/ui` senza nominarlo); i
 *   relativi interni fra cartelle di `src/` restano verdi.
 *
 * Regole delle cartelle (ports & adapters, Story 1.12; `BOUNDARY_RULES`),
 * ognuna con il suo caso rosso/verde in `tests/check-boundaries.test.ts`:
 * - `core`: `src/core` importa solo relativi interni a `src/core`, `zod`,
 *   `node:crypto`, `node:path/posix` e `node:path/win32` (esatti; `node:path`
 *   resta vietato). Limite: i due moduli dei path servono per le funzioni sulle
 *   stringhe, ma il loro `resolve` e `relative` leggono la cartella corrente, e
 *   il gate non lo rileva; import dinamici e `require` hanno un argomento letterale; il
 *   testo senza commenti non nomina `process`, `console`, `fetch`,
 *   `globalThis`, `global`, `eval`, `Buffer`, `__dirname`, `__filename` né
 *   `import.meta` (gli accessi a membro come `job.process()` restano verdi):
 *   niente disco, rete, console, exit code né MCP;
 * - `app`: `src/app` è puro allo stesso modo, e in più importa `src/core`;
 * - `adapters`: un file di `src/adapters/<nome>/` importa, con un relativo,
 *   solo dal proprio adattatore, da `src/app` e da `src/core`: gli adattatori
 *   si legano solo in `src/main.ts`;
 * - `penpot`: solo `src/adapters/penpot/**` importa il client MCP
 *   (`@modelcontextprotocol/sdk/…/client…`). Il gate controlla il client MCP,
 *   non ogni accesso di rete;
 * - `v3`: nessuna cartella `v3` (segmento di path) in `src/`, né import
 *   relativi verso una cartella `v3`: il codice nuovo vive nelle cartelle del
 *   seed, non in una copia dello spike.
 *
 * Le basi shadcn della v1 (`data/bases/`) non esistono più (Story 2.16):
 * se ricomparissero, verrebbero scansionate con le stesse regole di `src/`.
 *
 * Lo schema è quello del gate di `@app/contracts` (action item retro Epic 1,
 * chiuso per `scripts` nella Story 2.19): `checkBoundaries` è pura rispetto
 * al processo (niente exit, niente console) e il CLI gira solo se lo script
 * è invocato direttamente.
 *
 * Come legge gli import: con il parser del compilatore TypeScript
 * (`ts.createSourceFile`, la stessa grammatica di `tsc`), non con regex sul
 * testo. Sono import le dichiarazioni `import`/`export … from`,
 * `import x = require()`, `import()`, `require()` e gli `import("x")` di
 * tipo: un testo che sembra un import dentro una stringa o un template
 * (`"copia from 'x'"`) non lo è. Un sorgente che il parser non legge è uno
 * `scanError` (il CLI esce 1).
 *
 * Limiti dichiarati, tutti in direzione chiusa: la vista `raw` (commenti
 * tolti, literal intatti) resta un backstop sul testo, e segnala qualunque
 * `@app/`, `@penpot-ds/ui` e `apps/` anche dentro una
 * stringa, e il client MCP fuori da `src/adapters/penpot` (cercato in ogni
 * literal). Un path composto a runtime fuori da `core` e `app` sfugge a un
 * gate statico; lì `import()`/`require()` con argomento non letterale sono
 * rossi.
 */

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import ts from "typescript";

const SOURCE_EXTENSION = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

/** `@app/*`, `@penpot-ds/ui` e `apps/*` sono vietati. */
export function isForbiddenSpecifier(specifier) {
  if (specifier.startsWith("@app/")) return true;
  if (specifier.startsWith("@penpot-ds/ui")) return true;
  if (specifier === "apps" || specifier.startsWith("apps/")) return true;
  return false;
}

/** Tutte le stringhe literal di una riga: servono solo al client MCP (regola `penpot`, fail-closed). */
const STRING_LITERAL = /["'`]([^"'`\n]+)["'`]/g;

/** Backstop sul testo: `@app/`, `@penpot-ds/ui` e `apps/`, anche non in forma di import. */
const FORBIDDEN_RAW = [
  /@app\//,
  /@penpot-ds\/ui/,
  /(^|[^\w@./-])apps\//,
];

/**
 * Un import relativo che, risolto rispetto al file, esce dalla radice del
 * package (es. `../../ui/src/y` o `../../apps/web/src/x`): aggira il confine
 * senza nominare `@penpot-ds/ui` né `apps/`. Un import relativo interno fra
 * cartelle di `src/` (`../core/dirs`) resta verde.
 */
export function escapesPackageRoot(packageRoot, file, specifier) {
  const target = relative(resolve(packageRoot), resolve(dirname(file), specifier));
  return target === ".." || target.startsWith(`..${sep}`) || isAbsolute(target);
}

const PURE =
  "zod, node:crypto, node:path/posix e node:path/win32; niente process, console, fetch, globalThis, global, eval, Buffer, __dirname, __filename, import.meta";

/** Le regole delle cartelle: la chiave compare in ogni `reason`. */
export const BOUNDARY_RULES = Object.freeze({
  core: `core: src/core puro (solo relativi interni, ${PURE})`,
  app: `app: src/app puro (solo relativi interni o di src/core, ${PURE})`,
  adapters: "adapters: un adattatore importa solo se stesso, src/app e src/core, mai un altro adattatore né src/main",
  penpot: "penpot: solo src/adapters/penpot importa il client MCP",
  v3: "v3: nessuna cartella v3",
});

/** Il client MCP in ogni forma: `@modelcontextprotocol/sdk/client`, `…/client/index.js`, `…/dist/esm/client/…`. */
export function isMcpClientSpecifier(specifier) {
  if (!specifier.startsWith("@modelcontextprotocol/sdk/")) return false;
  return specifier
    .split("/")
    .slice(2)
    .some((segment) => segment === "client" || segment.startsWith("client."));
}

const PURE_BUILTINS = new Set(["node:crypto", "node:path/posix", "node:path/win32"]);

/** Specifier non relativi ammessi in `core` e `app`: `zod` (senza traversate) e i builtin puri, esatti. */
function isPureAllowedPackage(specifier) {
  if (PURE_BUILTINS.has(specifier)) return true;
  const traverses = specifier.split("/").some((segment) => segment === ".." || segment === ".");
  if (specifier === "zod" || specifier.startsWith("zod/")) return !traverses;
  return false;
}

/** In `core` e `app` il testo senza commenti non nomina il processo, la console, la rete né il globale. */
const PURE_FORBIDDEN_GLOBAL =
  /(?<![\w$])(?<!(?<!\.\.)\.)(?:\b(process|console|fetch|globalThis|global|eval|Buffer|__dirname|__filename)\b|\b(import)\s*\.\s*meta\b)/;
/** Backstop raw del client MCP: anche fuori da qualunque literal scannerizzato. */
const MCP_CLIENT_RAW = /@modelcontextprotocol\/sdk\/(?:[^"'`\s]*\/)?client(?![\w-])/;

/** Path relativo al package, a segmenti. */
function segmentsOf(packageRoot, path) {
  return relative(packageRoot, path).split(sep);
}

function hasV3Segment(segments) {
  return segments.some((segment) => segment.toLowerCase() === "v3");
}

/** True se `target` (assoluto) è `dir` o sta sotto `dir`. */
function isInside(dir, target) {
  const rel = relative(dir, target);
  return rel === "" || (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel));
}

function stripComments(source) {
  let out = "";
  let i = 0;
  const n = source.length;
  while (i < n) {
    const two = source.slice(i, i + 2);
    if (two === "//") {
      while (i < n && source[i] !== "\n") {
        out += " ";
        i++;
      }
      continue;
    }
    if (two === "/*") {
      out += "  ";
      i += 2;
      while (i < n && source.slice(i, i + 2) !== "*/") {
        out += source[i] === "\n" ? "\n" : " ";
        i++;
      }
      out += "  ";
      i += 2;
      continue;
    }
    const ch = source[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      out += ch;
      i++;
      while (i < n && source[i] !== ch) {
        out += source[i];
        if (source[i] === "\\" && i + 1 < n) {
          i++;
          out += source[i];
        }
        i++;
      }
      if (i < n) {
        out += source[i];
        i++;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

const SCRIPT_KIND = {
  ".ts": ts.ScriptKind.TS,
  ".mts": ts.ScriptKind.TS,
  ".cts": ts.ScriptKind.TS,
  ".tsx": ts.ScriptKind.TSX,
  ".js": ts.ScriptKind.JS,
  ".mjs": ts.ScriptKind.JS,
  ".cjs": ts.ScriptKind.JS,
  ".jsx": ts.ScriptKind.JSX,
};

/** Un argomento letterale: stringa o template senza interpolazioni. */
function literalText(node) {
  return node !== undefined && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : undefined;
}

/**
 * Gli import veri di un sorgente, letti dal parser TypeScript: `imports` con
 * specifier e riga, `nonLiteralLoads` con la riga di ogni `import()`/`require()`
 * (o `import x = require()`) il cui argomento non è un literal, `parseErrors`
 * con i messaggi del parser.
 */
function extractImports(path, raw) {
  const extension = path.slice(path.lastIndexOf("."));
  const sourceFile = ts.createSourceFile(path, raw, ts.ScriptTarget.Latest, true, SCRIPT_KIND[extension] ?? ts.ScriptKind.TS);
  const lineOf = (node) => sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const imports = [];
  const nonLiteralLoads = [];
  const load = (node, argument) => {
    const specifier = literalText(argument);
    if (specifier !== undefined) {
      imports.push({ specifier, line: lineOf(argument) });
      return;
    }
    nonLiteralLoads.push({ line: lineOf(node) });
    // Un template con interpolazioni passa anche come testo (`../../ui/${x}`):
    // le regole di package e di cartella lo giudicano dal prefisso.
    if (argument !== undefined && ts.isTemplateExpression(argument)) {
      imports.push({ specifier: argument.getText(sourceFile).slice(1, -1), line: lineOf(argument) });
    }
  };
  /** Il callee senza parentesi: `(require)` vale `require`. */
  const unwrap = (node) => (ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node);
  /** `import(…)`, `require(…)`, `(require)(…)` e `x.require(…)` (es. `module.require`). */
  const isLoadCallee = (node) =>
    node.kind === ts.SyntaxKind.ImportKeyword ||
    (ts.isIdentifier(node) && node.text === "require") ||
    (ts.isPropertyAccessExpression(node) && node.name.text === "require");

  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined) {
      load(node, node.moduleSpecifier);
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      load(node, node.moduleReference.expression);
    } else if (ts.isCallExpression(node)) {
      if (isLoadCallee(unwrap(node.expression))) load(node, node.arguments[0]);
    } else if (ts.isImportTypeNode(node)) {
      const argument = ts.isLiteralTypeNode(node.argument) ? node.argument.literal : undefined;
      load(node, argument);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);

  // `parseDiagnostics` non è nell'API pubblica: se sparisse, il gate non saprebbe
  // se ha letto tutto, e lo dice (fail-closed).
  const diagnostics = sourceFile.parseDiagnostics;
  const parseErrors = Array.isArray(diagnostics)
    ? diagnostics.map((diagnostic) => {
        const line = diagnostic.start !== undefined ? sourceFile.getLineAndCharacterOfPosition(diagnostic.start).line + 1 : "?";
        return `riga ${line}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`;
      })
    : ["il parser TypeScript non espone parseDiagnostics: impossibile sapere se il sorgente è stato letto"];
  return { imports, nonLiteralLoads, parseErrors };
}

function sourceFiles(dir, visitedRealDirs, errors, dirs = []) {
  let out = [];
  let realDir;
  try {
    realDir = realpathSync(dir);
  } catch {
    errors.push({ path: dir, reason: "assente o irraggiungibile" });
    return out;
  }
  if (visitedRealDirs.has(realDir)) return out;
  visitedRealDirs.add(realDir);
  dirs.push(dir);

  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    errors.push({ path: dir, reason: "lettura fallita (permessi o I/O)" });
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry);
    let st;
    try {
      st = statSync(full);
    } catch {
      errors.push({ path: full, reason: "stat fallito (symlink rotto o permessi)" });
      continue;
    }
    if (st.isDirectory()) {
      out = out.concat(sourceFiles(full, visitedRealDirs, errors, dirs));
    } else if (SOURCE_EXTENSION.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Violazioni delle regole delle cartelle per un file. `parsed` sono gli import veri
 * (`extractImports`), `scanned` è il sorgente senza commenti; `rawLines` serve
 * solo a citare la riga originale.
 */
function folderRuleViolations(packageRoot, path, parsed, scanned, rawLines) {
  const out = [];
  const file = relative(packageRoot, path);
  const segments = segmentsOf(packageRoot, path);
  const inSrc = segments[0] === "src";
  const area = inSrc ? segments[1] : undefined;
  /** `core` o `app` quando il file sta in uno strato puro. */
  const pure = (area === "core" || area === "app") && segments.length > 2 ? area : undefined;
  const inAdapters = area === "adapters" && segments.length > 2;
  const inPenpot = inAdapters && segments[2] === "penpot" && segments.length > 3;
  const coreDir = resolve(packageRoot, "src", "core");
  const appDir = resolve(packageRoot, "src", "app");
  const layer = pure === "core" ? "nel nucleo" : "in src/app";
  /** Le cartelle che uno strato puro può importare: `core` solo sé stesso. */
  const pureDirs = pure === "app" ? [appDir, coreDir] : [coreDir];
  /** Le cartelle che un adattatore può importare: la propria (se ne ha una), `app` e `core`. */
  const adapterDirs = [...(segments.length > 3 ? [resolve(packageRoot, "src", "adapters", segments[2])] : []), appDir, coreDir];
  const push = (rule, line, detail, specifier) =>
    out.push({
      file,
      ...(line !== undefined ? { line } : {}),
      ...(specifier !== undefined ? { specifier } : {}),
      rule,
      reason: `${BOUNDARY_RULES[rule]} — ${detail}`,
      text: typeof line === "number" ? (rawLines[line - 1]?.trim() ?? "") : "",
    });

  if (hasV3Segment(segments)) push("v3", undefined, "il file sta in una cartella v3");

  let penpotSeen = false;
  scanned.split("\n").forEach((lineText, index) => {
    const line = index + 1;
    for (const match of lineText.matchAll(STRING_LITERAL)) {
      if (!inPenpot && isMcpClientSpecifier(match[1])) {
        penpotSeen = true;
        push("penpot", line, "il client MCP si importa solo da src/adapters/penpot", match[1]);
      }
    }
    if (pure) {
      const global = PURE_FORBIDDEN_GLOBAL.exec(lineText);
      if (global) push(pure, line, `\`${global[1] ?? "import.meta"}\` ${layer} (niente processo, console né rete)`);
    }
  });

  for (const { specifier, line } of parsed.imports) {
    const relativeSpecifier = specifier === "." || specifier === ".." || specifier.startsWith("./") || specifier.startsWith("../");
    const target = relativeSpecifier ? resolve(dirname(path), specifier) : undefined;
    if (target !== undefined && hasV3Segment(segmentsOf(packageRoot, target))) {
      push("v3", line, `import relativo verso una cartella v3 (${relative(packageRoot, target)})`, specifier);
    }
    if (pure) {
      const allowed =
        target !== undefined ? pureDirs.some((dir) => isInside(dir, target)) && !specifier.includes("${") : isPureAllowedPackage(specifier);
      if (!allowed) push(pure, line, `import di "${specifier}" non ammesso ${layer}`, specifier);
    }
    if (inAdapters && target !== undefined && !adapterDirs.some((dir) => isInside(dir, target))) {
      push("adapters", line, `import fuori dall'adattatore (${relative(packageRoot, target)})`, specifier);
    }
  }
  if (pure) {
    for (const { line } of parsed.nonLiteralLoads) push(pure, line, "import dinamico o require con argomento non letterale");
  }

  if (!inPenpot && !penpotSeen && MCP_CLIENT_RAW.test(scanned)) {
    push("penpot", "?", "il client MCP compare fuori da qualunque literal scannerizzato (possibile scanner desincronizzato)");
  }
  return out;
}

/** @param {{ packageRoot: string }} options */
export function checkBoundaries({ packageRoot }) {
  const violations = [];
  const scanErrors = [];
  const srcDir = join(packageRoot, "src");
  const srcDirs = [];
  const srcFiles = sourceFiles(srcDir, new Set(), scanErrors, srcDirs);
  // Le basi shadcn della v1 (`data/bases/`) non esistono più (Story 2.16):
  // se ricomparissero sarebbero codice, con le stesse regole.
  const basesDir = join(packageRoot, "data", "bases");
  const files = existsSync(basesDir) ? srcFiles.concat(sourceFiles(basesDir, new Set(), scanErrors)) : srcFiles;

  for (const path of files) {
    let raw;
    try {
      raw = readFileSync(path, "utf8");
    } catch {
      scanErrors.push({ path, reason: "lettura fallita" });
      continue;
    }
    const file = relative(packageRoot, path);
    const rawLines = raw.split("\n");
    const scanned = stripComments(raw);
    const parsed = extractImports(path, raw);
    for (const message of parsed.parseErrors) scanErrors.push({ path, reason: `sintassi non leggibile dal parser TypeScript (${message})` });
    for (const { specifier, line } of parsed.imports) {
      const text = rawLines[line - 1]?.trim() ?? "";
      if (isForbiddenSpecifier(specifier)) violations.push({ file, line, specifier, text });
      const relativeSpecifier = specifier.startsWith("./") || specifier.startsWith("../");
      if (relativeSpecifier && escapesPackageRoot(packageRoot, path, specifier)) {
        violations.push({
          file,
          line,
          specifier,
          reason: `import relativo fuori dalla radice del package (${relative(packageRoot, resolve(dirname(path), specifier))})`,
          text,
        });
      }
    }
    if (FORBIDDEN_RAW.some((pattern) => pattern.test(scanned))) {
      violations.push({
        file,
        line: "?",
        text: "contiene uno specifier vietato nel testo, anche fuori dagli import (backstop raw)",
      });
    }
    violations.push(...folderRuleViolations(packageRoot, path, parsed, scanned, rawLines));
  }

  // Una cartella v3 senza sorgenti (anche vuota) è rossa lo stesso; se
  // contiene file, sono già rossi loro.
  const v3Files = violations.filter((violation) => violation.rule === "v3").map((violation) => violation.file);
  for (const dir of srcDirs) {
    const rel = relative(packageRoot, dir);
    if (rel.split(sep).at(-1)?.toLowerCase() !== "v3") continue;
    if (v3Files.some((file) => file.startsWith(`${rel}${sep}`))) continue;
    violations.push({ file: rel, rule: "v3", reason: `${BOUNDARY_RULES.v3} — cartella v3 in src/` });
  }

  // Un gate che non ha guardato nulla non può dire verde.
  if (srcFiles.length === 0 && scanErrors.length === 0) {
    scanErrors.push({ path: srcDir, reason: "nessun sorgente trovato: src/ è vuota" });
  }

  return { violations, scanErrors, scannedFileCount: files.length };
}

function fail(header, items) {
  console.error(`\n✖ ${header} (${items.length}):\n`);
  // Le violazioni hanno `file`, gli errori di scansione `path`.
  for (const { file, path, line, text, reason, specifier } of items) {
    console.error(`  ${file ?? path}${line !== undefined ? `:${line}` : ""}${specifier ? ` (${specifier})` : ""}${reason ? ` — ${reason}` : ""}`);
    if (text) console.error(`    ${text}`);
    console.error();
  }
  process.exit(1);
}

function main() {
  const packageRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const { violations, scanErrors, scannedFileCount } = checkBoundaries({ packageRoot });
  if (scanErrors.length > 0) fail("Impossibile scannerizzare alcuni elementi del confine", scanErrors);
  if (violations.length > 0) fail("Violazione dei confini di scripts", violations);
  console.log(
    [
      `✔ Confine scripts rispettato (${scannedFileCount} file)`,
      "  package: @app/*, @penpot-ds/ui, apps/* e relativi fuori dal package vietati (import letti dal parser TypeScript)",
      ...Object.values(BOUNDARY_RULES).map((rule) => `  ${rule}`),
    ].join("\n"),
  );
}

// Senza questa guardia, importare il modulo dal test eseguirebbe il CLI e il suo `process.exit()`.
const isDirectInvocation = (() => {
  if (process.argv[1] === undefined) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
})();

if (isDirectInvocation) main();
