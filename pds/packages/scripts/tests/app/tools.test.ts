import { describe, expect, it } from "vitest";

import { TOOL_NAMES, type ToolName } from "../../src/adapters/mcp/tools";
import { runBuildOrder } from "../../src/app/build-order";
import { runDescribeComponent } from "../../src/app/describe-component";
import { runExtractTheme } from "../../src/app/extract-theme";
import { runGenerateComponent } from "../../src/app/generate-component";
import { runGroupVariants } from "../../src/app/group-variants";
import type { Ports } from "../../src/app/ports";
import { runReadConfig } from "../../src/app/read-config";
import { runTokensFromCss } from "../../src/app/tokens-from-css";
import { runVerifyComponent } from "../../src/app/verify-component";
import { memoryPorts } from "../fixtures/memory-ports";

/**
 * Ogni strumento ha il suo caso d'uso, che gira con le sole porte in memoria.
 * Uno strumento nuovo senza voce qui non compila. Il comportamento di ognuno è
 * nel suo file accanto.
 */
const USE_CASES: Record<ToolName, (ports: Ports) => Promise<unknown>> = {
  read_config: (ports) => runReadConfig(ports),
  describe_component: (ports) => runDescribeComponent(ports, { name: "badge" }),
  verify_component: (ports) => runVerifyComponent(ports, { name: "badge" }),
  build_order: (ports) => runBuildOrder(ports, { names: ["badge"] }),
  generate_component: (ports) => runGenerateComponent(ports, { name: "badge" }),
  tokens_from_css: (ports) => runTokensFromCss(ports, { css: "@theme { --color-primary: #111111; }" }),
  extract_theme: (ports) => runExtractTheme(ports, {}),
  group_variants: (ports) => runGroupVariants(ports, { component: "chip" }),
};

describe("un caso d'uso per strumento", () => {
  it.each(TOOL_NAMES)("%s", async (tool) => {
    await expect(USE_CASES[tool](memoryPorts())).resolves.toBeDefined();
  });
});
