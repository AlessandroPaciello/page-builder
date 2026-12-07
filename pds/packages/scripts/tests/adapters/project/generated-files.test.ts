import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { GENERATOR_VERSION, sha256Hex, withGeneratedCssHeader, withGeneratedHeader } from "../../../src/core";
import { readPdsConfig } from "../../../src/adapters/project/config";
import { checkGeneratedFiles, generatedComponents, sourceFilesOf } from "../../../src/adapters/project/generated-files";
import { PROJECT_ROOT } from "../../fixtures/project-root";

/**
 * Livello 3 della CI (Story 2.24): hash e versione dei file `@generated` del
 * repo. Hash che non torna = blocco col path; versione diversa con hash
 * giusto = avviso col path.
 */

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "pds-generated-"));
  roots.push(root);
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function put(root: string, path: string, content: string): void {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), content);
}

const BODY = 'export const x = "x";\n';

/** Il layout usato dalle prove su cartelle temporanee. */
const CONFIG = { tokens_dir: "pds/packages/tokens/src", scan_dirs: ["packages", "apps", "pds/packages"] };
const COMPONENTS = "packages/ui/src/domains";

describe("livello 3 — sul repo vero", () => {
  it("la scansione vede davvero ogni cartella di scan_dirs e il tema", () => {
    const { scan_dirs: scanDirs, tokens_dir: tokensDir } = readPdsConfig(PROJECT_ROOT);
    const files = sourceFilesOf(PROJECT_ROOT, scanDirs).map((file) => file.slice(PROJECT_ROOT.length + 1).split(sep).join("/"));
    for (const dir of scanDirs) expect(files.some((file) => file.startsWith(`${dir}/`)), dir).toBe(true);
    expect(files).toContain(`${tokensDir}/theme.css`);
    expect(files.some((file) => file.split("/").includes("node_modules"))).toBe(false);
  });

  it("nessun file @generated del repo è stato modificato a mano", () => {
    const findings = checkGeneratedFiles(PROJECT_ROOT, readPdsConfig(PROJECT_ROOT));
    // Una GENERATOR_VERSION vecchia non ferma la CI, ma si vede nell'output.
    for (const finding of findings.filter((item) => item.level === "avviso")) console.warn(`pds livello 3 — avviso: ${finding.where}: ${finding.message}`);
    expect(findings.filter((finding) => finding.level === "blocco")).toEqual([]);
  });

  it("i componenti generati stanno dentro le cartelle scansionate", () => {
    const { scan_dirs: scanDirs, ui_components_dir: componentsDir } = readPdsConfig(PROJECT_ROOT);
    expect(generatedComponents(PROJECT_ROOT, componentsDir).length).toBeGreaterThan(0);
    expect(scanDirs.some((dir) => componentsDir.startsWith(`${dir}/`)), componentsDir).toBe(true);
  });
});

describe("livello 3 — rosso/verde su una cartella temporanea", () => {
  it("file generato intatto → nessun esito", () => {
    const root = tempRoot();
    put(root, "packages/ui/src/domains/badge/Badge.styles.ts", withGeneratedHeader(BODY));
    put(root, "apps/web/src/x.generated.tsx", withGeneratedHeader(BODY));
    expect(checkGeneratedFiles(root, CONFIG)).toEqual([]);
  });

  it("hash rotto (file editato a mano) → blocco che nomina il file", () => {
    const root = tempRoot();
    put(root, "packages/ui/src/domains/badge/Badge.styles.ts", `${withGeneratedHeader(BODY)}// ritocco a mano\n`);
    put(root, "apps/web/src/ok.ts", withGeneratedHeader(BODY));
    const findings = checkGeneratedFiles(root, CONFIG);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ level: "blocco", where: "packages/ui/src/domains/badge/Badge.styles.ts" });
  });

  it("anche in apps/ → blocco col path", () => {
    const root = tempRoot();
    put(root, "apps/web/src/x.tsx", withGeneratedHeader(BODY).replace('"x"', '"y"'));
    expect(checkGeneratedFiles(root, CONFIG)).toMatchObject([{ level: "blocco", where: "apps/web/src/x.tsx" }]);
  });

  it("versione vecchia (header `pds 0`) con hash giusto → avviso col path", () => {
    const root = tempRoot();
    expect(GENERATOR_VERSION).not.toBe("0");
    put(root, "packages/ui/src/domains/badge/Badge.stories.tsx", `// @generated pds 0 sha256:${sha256Hex(BODY)} — non modificare a mano\n${BODY}`);
    expect(checkGeneratedFiles(root, CONFIG)).toMatchObject([{ level: "avviso", where: "packages/ui/src/domains/badge/Badge.stories.tsx" }]);
  });

  it("versione vecchia e hash rotto → blocco", () => {
    const root = tempRoot();
    put(root, "packages/a.ts", `// @generated pds 0 sha256:${sha256Hex(BODY)} — non modificare a mano\n${BODY}// a mano\n`);
    expect(checkGeneratedFiles(root, CONFIG)).toMatchObject([{ level: "blocco", where: "packages/a.ts" }]);
  });

  it.each([
    ["hash troncato", `// @generated pds 1 sha256:abc — non modificare a mano\n${BODY}`],
    ["refuso", `// @generated pds 1 sha265:${sha256Hex(BODY)} — non modificare a mano\n${BODY}`],
    ["intestazione senza testo finale", `// @generated pds 1 sha256:${sha256Hex(BODY)}\n${BODY}`],
  ])("marker rovinato (%s) → blocco col path", (_label, content) => {
    const root = tempRoot();
    put(root, "packages/ui/src/domains/badge/Badge.styles.ts", content);
    expect(checkGeneratedFiles(root, CONFIG)).toMatchObject([{ level: "blocco", where: "packages/ui/src/domains/badge/Badge.styles.ts" }]);
  });

  it("un altro generatore (@generated senza pds) non è un marker di pds", () => {
    const root = tempRoot();
    put(root, "pds/packages/tokens/src/tokens.generated.ts", `/* @generated from Penpot design tokens — DO NOT EDIT BY HAND. */\n// @generated by other\n${BODY}`);
    expect(checkGeneratedFiles(root, CONFIG)).toEqual([]);
  });

  it("file senza marker, altre estensioni e cartelle escluse non si guardano", () => {
    const root = tempRoot();
    const broken = `${withGeneratedHeader(BODY)}// a mano\n`;
    put(root, "packages/ui/src/mine.ts", BODY);
    put(root, "packages/ui/src/readme.md", broken);
    for (const skipped of ["node_modules", "dist", ".next", "storybook-static"]) put(root, `packages/ui/${skipped}/x.ts`, broken);
    put(root, "other/x.ts", broken);
    expect(checkGeneratedFiles(root, CONFIG)).toEqual([]);
  });

  it("una root senza packages/ né apps/ → nessun esito", () => {
    expect(checkGeneratedFiles(tempRoot(), CONFIG)).toEqual([]);
  });
});

describe("livello 3 — file CSS (Story 2.26)", () => {
  it("un .css @generated intatto → nessun esito", () => {
    const root = tempRoot();
    put(root, "pds/packages/tokens/src/theme.css", withGeneratedCssHeader("body {}\n"));
    expect(checkGeneratedFiles(root, CONFIG)).toEqual([]);
  });

  it("un .css @generated modificato a mano → blocco che nomina il file e extract_theme", () => {
    const root = tempRoot();
    put(root, "pds/packages/tokens/src/theme.css", `${withGeneratedCssHeader("body {}\n")}/* a mano */\n`);
    const findings = checkGeneratedFiles(root, CONFIG);
    expect(findings).toMatchObject([{ level: "blocco", where: "pds/packages/tokens/src/theme.css" }]);
    expect(findings[0]!.message).toContain("extract_theme");
  });

  it("un .css con marker rovinato (hash troncato) → blocco", () => {
    const root = tempRoot();
    put(root, "pds/packages/tokens/src/fonts.css", `/* @generated pds 1 sha256:abc — non modificare a mano */\nbody {}\n`);
    expect(checkGeneratedFiles(root, CONFIG)).toMatchObject([{ level: "blocco", where: "pds/packages/tokens/src/fonts.css" }]);
  });

  it("tokens.generated.ts (sotto pds/packages/tokens/src/) si rigenera con extract_theme", () => {
    const root = tempRoot();
    expect(GENERATOR_VERSION).not.toBe("0");
    put(root, "pds/packages/tokens/src/tokens.generated.ts", `// @generated pds 0 sha256:${sha256Hex(BODY)} — non modificare a mano\n${BODY}`);
    const findings = checkGeneratedFiles(root, CONFIG);
    expect(findings).toMatchObject([{ level: "avviso", where: "pds/packages/tokens/src/tokens.generated.ts" }]);
    expect(findings[0]!.message).toContain("extract_theme");
  });
});

describe("livello 3 — il tema in pds/", () => {
  it("un file del tema in pds/ modificato a mano è un blocco, anche con un tema intatto accanto", () => {
    const root = tempRoot();
    put(root, "pds/packages/tokens/src/theme.css", withGeneratedCssHeader("body {}\n"));
    put(root, "pds/packages/tokens/src/tokens.generated.ts", `${withGeneratedHeader(BODY)}// a mano\n`);
    const findings = checkGeneratedFiles(root, CONFIG);
    expect(findings).toMatchObject([{ level: "blocco", where: "pds/packages/tokens/src/tokens.generated.ts" }]);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.message).toContain("extract_theme");
  });
});

describe("generatedComponents", () => {
  it("solo le cartelle con un <Comp>.styles.ts che ha il marker", () => {
    const root = tempRoot();
    put(root, "packages/ui/src/domains/badge/Badge.styles.ts", withGeneratedHeader(BODY));
    put(root, "packages/ui/src/domains/shop-card/ShopCard.styles.ts", BODY);
    put(root, "packages/ui/src/domains/card/Card.tsx", BODY);
    expect(generatedComponents(root, COMPONENTS)).toEqual(["badge"]);
    expect(generatedComponents(tempRoot(), COMPONENTS)).toEqual([]);
  });
});

describe("cartelle e radici dalla configurazione", () => {
  const broken = `${withGeneratedHeader(BODY)}// a mano\n`;

  it("si scansionano solo le radici date; una inesistente si salta", () => {
    const root = tempRoot();
    put(root, "design/a.ts", broken);
    put(root, "packages/b.ts", broken);
    const findings = checkGeneratedFiles(root, { tokens_dir: "design/tema", scan_dirs: ["./design/", "non-esiste"] });
    expect(findings.map((finding) => finding.where)).toEqual(["design/a.ts"]);
  });

  it("radici sovrapposte non duplicano i rilievi", () => {
    const root = tempRoot();
    put(root, "design/tema/a.ts", broken);
    const findings = checkGeneratedFiles(root, { tokens_dir: "design/tema", scan_dirs: ["design", "design/tema", "./design/", "."] });
    expect(findings.map((finding) => finding.where)).toEqual(["design/tema/a.ts"]);
  });

  it.each(["design/tema", "./design/tema/"])("tokens_dir %s: dentro → extract_theme, fuori (anche tema-x) → generate_component", (tokensDir) => {
    const root = tempRoot();
    put(root, "design/tema/a.ts", broken);
    put(root, "design/tema-x/b.ts", broken);
    put(root, "design/c.ts", `// @generated pds 1 sha256:abc — non modificare a mano\n${BODY}`);
    const findings = checkGeneratedFiles(root, { tokens_dir: tokensDir, scan_dirs: ["design"] });
    const commandOf = Object.fromEntries(findings.map((finding) => [finding.where, /extract_theme|generate_component/.exec(finding.message)?.[0]]));
    expect(commandOf).toEqual({ "design/c.ts": "generate_component", "design/tema-x/b.ts": "generate_component", "design/tema/a.ts": "extract_theme" });
  });

  it.each(["lib/componenti", "./lib/componenti/"])("generatedComponents legge %s", (componentsDir) => {
    const root = tempRoot();
    put(root, "lib/componenti/badge/Badge.styles.ts", withGeneratedHeader(BODY));
    put(root, `${COMPONENTS}/card/Card.styles.ts`, withGeneratedHeader(BODY));
    expect(generatedComponents(root, componentsDir)).toEqual(["badge"]);
  });
});
