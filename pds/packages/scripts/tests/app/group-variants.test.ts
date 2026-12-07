import { describe, expect, it } from "vitest";

import { runGroupVariants } from "../../src/app/group-variants";
import { CHIP_CELLS, GROUP_CONTRACTS, REGISTRIES, variantReading } from "../fixtures/components";
import { memoryPorts } from "../fixtures/memory-ports";

const registries = { ...REGISTRIES, contracts: GROUP_CONTRACTS };

describe("group_variants", () => {
  it("contratti prima di Penpot; il piano del nucleo scrive su Penpot e non sul disco", async () => {
    const ports = memoryPorts({ registries });
    expect(await runGroupVariants(ports, { component: "chip" })).toMatchObject({ outcome: "raggruppato", component: "chip" });
    expect(ports.calls).toEqual(["project.readConfig", "contracts.load", "penpot.groupVariants chip"]);
    expect(ports.writes).toEqual({ changes: [], theme: [], penpot: ["chip"] });
  });

  it("cella di partenza mancante → blocco del piano, niente scritto", async () => {
    const ports = memoryPorts({ registries, variants: { chip: variantReading("chip", CHIP_CELLS.filter((cell) => cell.id !== "chip-md-false")) } });
    await expect(runGroupVariants(ports, { component: "chip" })).rejects.toThrow("cella di partenza");
    expect(ports.writes.penpot).toEqual([]);
  });

  it.each([
    ["configurazione errata", { config: new Error("campo pds errato") }, "campo pds errato"],
    ["contratti errati", { registries: new Error("contratti rotti") }, "contratti rotti"],
  ])("%s → Penpot non letto", async (_label, options, message) => {
    const ports = memoryPorts(options);
    await expect(runGroupVariants(ports, { component: "chip" })).rejects.toThrow(message);
    expect(ports.calls.filter((call) => call.startsWith("penpot."))).toEqual([]);
    expect(ports.writes.penpot).toEqual([]);
  });
});
