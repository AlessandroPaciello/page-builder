import { describe, expect, it } from "vitest";

import { runVerifyComponent } from "../../src/app/verify-component";
import { memoryPorts } from "../fixtures/memory-ports";
import { PDS_CONFIG } from "../fixtures/pds-config";

describe("verify_component", () => {
  it("configurazione e contratti prima di Penpot; nessuna scrittura", async () => {
    const ports = memoryPorts({ config: { ...PDS_CONFIG, ui_components_dir: "./lib/componenti/" } });
    const { findings } = await runVerifyComponent(ports, { name: "badge" });
    expect(findings.filter((finding) => finding.level !== "avviso")).toEqual([]);
    expect(ports.calls).toEqual([
      "project.readConfig",
      "contracts.load",
      "penpot.readComponent badge",
      "penpot.readTokenCatalog",
      "project.componentFiles lib/componenti badge",
    ]);
    expect(ports.writes).toEqual({ changes: [], theme: [], penpot: [] });
  });

  it("il TSX esistente arriva alla verifica: una parte non usata dà l'avviso", async () => {
    const ports = memoryPorts({ files: { badge: { existingTsx: "export function Badge() { return null; }\n" } } });
    const { findings } = await runVerifyComponent(ports, { name: "badge" });
    expect(findings.some((finding) => finding.level === "avviso" && finding.message.includes("label"))).toBe(true);
  });

  it.each([
    ["configurazione errata", { config: new Error("campo pds errato") }, "campo pds errato"],
    ["contratti errati", { registries: new Error("contratti rotti") }, "contratti rotti"],
  ])("%s → Penpot non letto", async (_label, options, message) => {
    const ports = memoryPorts(options);
    await expect(runVerifyComponent(ports, { name: "badge" })).rejects.toThrow(message);
    expect(ports.calls.filter((call) => call.startsWith("penpot."))).toEqual([]);
  });
});
