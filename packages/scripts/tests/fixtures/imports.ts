import type { ImportConvention } from "../../src/core";

/** La convenzione di import del design system di page-builder (campo `pds` della root). */
export const DS_IMPORTS: ImportConvention = {
  cn: "../../lib/utils",
  variants: "class-variance-authority",
  storyTypes: "@storybook/react",
};
