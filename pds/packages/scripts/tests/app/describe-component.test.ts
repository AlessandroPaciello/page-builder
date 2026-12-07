import { describe, expect, it } from "vitest";

import { runDescribeComponent } from "../../src/app/describe-component";
import { badgeLettura } from "../fixtures/components";
import { memoryPorts } from "../fixtures/memory-ports";

describe("describe_component", () => {
  it("la Lettura di Penpot così com'è, anche con una configurazione errata", async () => {
    const ports = memoryPorts({ config: new Error("campo pds errato"), registries: new Error("contratti rotti") });
    expect(await runDescribeComponent(ports, { name: "badge" })).toEqual(badgeLettura());
    expect(ports.calls).toEqual(["penpot.readComponent badge"]);
  });

  it("Penpot fallisce → il suo errore", async () => {
    await expect(runDescribeComponent(memoryPorts(), { name: "nope" })).rejects.toThrow('Nessun componente "nope"');
  });
});
