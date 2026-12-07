import type { PenpotPort } from "../../app/ports";
import { groupVariants } from "./group-variants";
import { readPenpotTokenCatalog } from "./penpot-reader";
import { readComponent } from "./read-component";

/** La porta Penpot sul server MCP vero; endpoint e token si risolvono a ogni chiamata. */
export function createPenpotAdapter(): PenpotPort {
  return {
    readComponent: (name) => readComponent(name),
    readTokenCatalog: () => readPenpotTokenCatalog(),
    groupVariants: (component, plan) => groupVariants(component, plan),
  };
}
