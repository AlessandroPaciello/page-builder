import { describe, expect, it } from "vitest";

import { runReadConfig } from "../../src/app/read-config";
import { MEMORY_ROOT, memoryPorts } from "../fixtures/memory-ports";
import { PDS_CONFIG } from "../fixtures/pds-config";

describe("read_config", () => {
  it("root e configurazione del progetto, senza toccare Penpot né i contratti", async () => {
    const ports = memoryPorts();
    expect(await runReadConfig(ports)).toEqual({ root: MEMORY_ROOT, config: PDS_CONFIG });
    expect(ports.calls).toEqual(["project.readConfig"]);
  });

  it("configurazione errata → il suo errore", async () => {
    await expect(runReadConfig(memoryPorts({ config: new Error("campo pds errato") }))).rejects.toThrow("campo pds errato");
  });
});
