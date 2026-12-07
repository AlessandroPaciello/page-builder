import { describe, expect, it } from "vitest";

import { runExtractTheme } from "../../src/app/extract-theme";
import { memoryPorts } from "../fixtures/memory-ports";
import { PDS_CONFIG } from "../fixtures/pds-config";

describe("extract_theme", () => {
  it("la configurazione prima di Penpot, poi i file del tema in tokens_dir", async () => {
    const ports = memoryPorts();
    const result = await runExtractTheme(ports, {});
    const dir = PDS_CONFIG.tokens_dir;
    expect(result).toEqual({ written: [`${dir}/theme.css`, `${dir}/tokens.generated.ts`, `${dir}/fonts.css`], packages: [] });
    expect(ports.calls).toEqual(["project.readConfig", "penpot.readTokenCatalog", `project.writeThemeFiles ${dir}`]);
    expect(ports.writes.theme[0]!.files[0]!.content).toContain("@generated pds");
  });

  it("configurazione errata → Penpot non letto, niente scritto", async () => {
    const ports = memoryPorts({ config: new Error("campo pds errato") });
    await expect(runExtractTheme(ports, {})).rejects.toThrow("campo pds errato");
    expect(ports.calls).toEqual(["project.readConfig"]);
    expect(ports.writes.theme).toEqual([]);
  });

  it("collisione di token nella base → errore, niente scritto", async () => {
    const ports = memoryPorts({
      catalog: {
        themes: [],
        sets: [
          { name: "a", tokens: [{ name: "color.dup", type: "color", value: "#111111" }] },
          { name: "b", tokens: [{ name: "dup", type: "color", value: "#222222" }] },
        ],
      },
    });
    await expect(runExtractTheme(ports, {})).rejects.toThrow('"color.dup"');
    expect(ports.writes.theme).toEqual([]);
  });
});
