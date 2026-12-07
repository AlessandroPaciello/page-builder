import { describe, expect, it } from "vitest";

import { runGenerateComponent } from "../../src/app/generate-component";
import { componentPaths, type Finding } from "../../src/core";
import { badgeLettura, layer } from "../fixtures/components";
import { memoryPorts } from "../fixtures/memory-ports";
import { PDS_CONFIG } from "../fixtures/pds-config";

const DIR = PDS_CONFIG.ui_components_dir;
const BADGE = componentPaths(DIR, "badge");

describe("generate_component", () => {
  it("configurazione e contratti prima di Penpot, poi scrive i Change nella cartella del componente", async () => {
    const ports = memoryPorts();
    const result = await runGenerateComponent(ports, { name: "badge" });
    expect(result.written).toEqual([BADGE.styles, BADGE.stories, BADGE.tsx]);
    expect(ports.writes.changes).toEqual([{ componentsDir: DIR, name: "badge", changes: result.changes }]);
    expect(ports.calls).toEqual([
      "project.readConfig",
      "contracts.load",
      "penpot.readComponent badge",
      "penpot.readTokenCatalog",
      `project.componentFiles ${DIR} badge`,
      `project.generatedComponents ${DIR}`,
      `project.writeChanges ${DIR} badge`,
    ]);
  });

  it("domanda aperta → niente scritto", async () => {
    const ports = memoryPorts({ letture: { badge: badgeLettura(() => [layer({ name: "Testo", kind: "text" })]) } });
    const result = await runGenerateComponent(ports, { name: "badge" });
    expect(result.findings.some((finding) => finding.level === "domanda")).toBe(true);
    expect(result.written).toEqual([]);
    expect(ports.writes.changes).toEqual([]);
  });

  it.each(["blocco", "domanda"] as const)("un %s del generatore → niente scritto, anche se ci sono changes", async (level) => {
    const ports = memoryPorts();
    const finding: Finding = level === "domanda" ? { level, where: "x", message: "?", key: "part", options: ["label"] } : { level, where: "x", message: "no" };
    const result = await runGenerateComponent(ports, { name: "badge" }, () => ({
      changes: [{ action: "crea", path: BADGE.styles, content: "x\n" }],
      findings: [finding],
      suggestions: [],
    }));
    expect(result.written).toEqual([]);
    expect(ports.writes.changes).toEqual([]);
  });

  it.each([
    ["configurazione errata", { config: new Error("campo pds errato") }, "campo pds errato"],
    ["contratti errati", { registries: new Error("contratti rotti") }, "contratti rotti"],
  ])("%s → Penpot non letto, niente scritto", async (_label, options, message) => {
    const ports = memoryPorts(options);
    await expect(runGenerateComponent(ports, { name: "badge" })).rejects.toThrow(message);
    expect(ports.calls.filter((call) => call.startsWith("penpot."))).toEqual([]);
    expect(ports.writes.changes).toEqual([]);
  });
});
