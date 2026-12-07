import { describe, expect, it } from "vitest";

import { runBuildOrder } from "../../src/app/build-order";
import { memoryPorts } from "../fixtures/memory-ports";
import { PDS_CONFIG } from "../fixtures/pds-config";

describe("build_order", () => {
  it("legge in ordine di richiesta, restituisce l'annidato prima; nessuna scrittura", async () => {
    const ports = memoryPorts();
    expect(await runBuildOrder(ports, { names: ["shop-card", "badge"] })).toEqual({ order: ["badge", "shop-card"], findings: [] });
    expect(ports.calls).toEqual([
      "project.readConfig",
      "contracts.load",
      "penpot.readComponent shop-card",
      "penpot.readComponent badge",
      `project.generatedComponents ${PDS_CONFIG.ui_components_dir}`,
    ]);
    expect(ports.writes).toEqual({ changes: [], theme: [], penpot: [] });
  });

  it("i già generati vengono dal progetto", async () => {
    expect((await runBuildOrder(memoryPorts(), { names: ["shop-card"] })).order).toEqual([]);
    expect(await runBuildOrder(memoryPorts({ generated: ["badge"] }), { names: ["shop-card"] })).toEqual({ order: ["shop-card"], findings: [] });
  });

  it.each([
    ["configurazione errata", { config: new Error("campo pds errato") }, "campo pds errato"],
    ["contratti errati", { registries: new Error("contratti rotti") }, "contratti rotti"],
  ])("%s → Penpot non letto", async (_label, options, message) => {
    const ports = memoryPorts(options);
    await expect(runBuildOrder(ports, { names: ["badge"] })).rejects.toThrow(message);
    expect(ports.calls.filter((call) => call.startsWith("penpot."))).toEqual([]);
  });
});
