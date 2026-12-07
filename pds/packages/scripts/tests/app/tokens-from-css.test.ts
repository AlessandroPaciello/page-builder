import { describe, expect, it } from "vitest";

import { runTokensFromCss } from "../../src/app/tokens-from-css";
import { memoryPorts } from "../fixtures/memory-ports";

describe("tokens_from_css", () => {
  it("antepone il default di Tailwind al seme; non usa configurazione né Penpot", async () => {
    const ports = memoryPorts({ config: new Error("campo pds errato") });
    const { sets, themes, warnings } = await runTokensFromCss(ports, { css: "@theme { --color-primary: var(--color-neutral-900); }" });
    expect(sets.map((set) => set.name)).toEqual(["tailwind", "semantic"]);
    expect(themes).toEqual([]);
    expect(warnings).toEqual([]);
    expect(ports.calls).toEqual(["project.tailwindThemeCss"]);
    expect(ports.writes).toEqual({ changes: [], theme: [], penpot: [] });
  });
});
