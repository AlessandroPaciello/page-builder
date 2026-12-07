// @generated pds 1 sha256:0159d572e4625a987ea3006d8f36b2b9fc804bdbaf6ecb0b5b3c95dba96e05a3 — non modificare a mano
import { cva } from "class-variance-authority";

import type { CheckboxAxes } from "../checkbox/Checkbox.styles";

/** Assi `option` del contratto "option" (v1). */
export type OptionAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const optionParts = ["root", "checkbox", "label"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const optionListParts = [] as const;

export const optionStyles = {
  root: cva("flex flex-row gap-x-2 items-center pb-2 pl-2 pr-2 pt-2 rounded-sm"),
  checkbox: cva("h-4 w-4"),
  label: cva("font-normal font-sans text-popover-foreground text-sm tracking-normal"),
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const optionInstances = {
  checkbox: (_axes: OptionAxes = {}): CheckboxAxes => ({}),
};
