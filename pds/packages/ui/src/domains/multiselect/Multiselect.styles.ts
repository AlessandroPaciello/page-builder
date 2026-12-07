// @generated pds 1 sha256:eea2345039f448d303667f3e441aaa7ba1dad235d4d1ec77d95e0d0b490d1def — non modificare a mano
import { cva } from "class-variance-authority";

import type { MultiselectPanelAxes } from "../multiselect-panel/MultiselectPanel.styles";
import type { MultiselectTriggerAxes } from "../multiselect-trigger/MultiselectTrigger.styles";

/** Assi `option` del contratto "multiselect" (v1). */
export type MultiselectAxes = {
  readonly size?: "md" | "sm";
  readonly search?: "false" | "true";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const multiselectParts = ["root", "trigger", "helper", "panel"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const multiselectListParts = [] as const;

const multiselectCva = {
  root: cva("flex flex-col gap-y-2 items-start", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { size: "md", search: false },
  }),
  trigger: cva("self-stretch", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { size: "md", search: false },
  }),
  helper: cva("font-normal font-sans text-muted-foreground text-xs tracking-normal", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { size: "md", search: false },
  }),
  panel: cva("", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { size: "md", search: false },
  }),
};

/** `cva` tipizza i valori "true"/"false" come booleani: l'editor passa stringhe, qui diventano booleani. */
const multiselectBooleans = (props: MultiselectAxes = {}) => ({ ...props, search: props.search === undefined ? undefined : props.search === "true" });

export const multiselectStyles = {
  root: (props?: MultiselectAxes): string => multiselectCva.root(multiselectBooleans(props)),
  trigger: (props?: MultiselectAxes): string => multiselectCva.trigger(multiselectBooleans(props)),
  helper: (props?: MultiselectAxes): string => multiselectCva.helper(multiselectBooleans(props)),
  panel: (props?: MultiselectAxes): string => multiselectCva.panel(multiselectBooleans(props)),
};

const multiselectTriggerInstances: Readonly<Record<string, MultiselectTriggerAxes>> = {
  "md|false": { size: "md" },
  "md|true": { size: "md" },
  "sm|false": { size: "sm" },
  "sm|true": { size: "sm" },
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const multiselectInstances = {
  trigger: (axes: MultiselectAxes = {}): MultiselectTriggerAxes => multiselectTriggerInstances[[axes.size ?? "md", axes.search ?? "false"].join("|")] ?? {},
  panel: (_axes: MultiselectAxes = {}): MultiselectPanelAxes => ({}),
};
