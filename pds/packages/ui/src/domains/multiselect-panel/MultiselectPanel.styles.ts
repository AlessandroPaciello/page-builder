// @generated pds 1 sha256:b5a192fadd06a19b4b6010bfe926d784200c0b6f59fa5a8ce4b6fc0eeb0ed55e — non modificare a mano
import { cva } from "class-variance-authority";

import type { OptionAxes } from "../option/Option.styles";

/** Assi `option` del contratto "multiselect-panel" (v1). */
export type MultiselectPanelAxes = {
  readonly search?: "false" | "true";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const multiselectPanelParts = ["root", "options", "option", "empty", "empty-label", "search", "search-icon", "search-placeholder", "divider"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const multiselectPanelListParts = ["option"] as const;

const multiselectPanelCva = {
  root: cva("bg-popover border-(length:--border-width-default) border-border flex flex-col items-start pb-1 pl-1 pr-1 pt-1 rounded-md shadow-md", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  options: cva("flex flex-col items-start self-stretch", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  option: cva("self-stretch", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  empty: cva("", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  "empty-label": cva("", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  search: cva("flex flex-row gap-x-2 items-center pb-2 pl-2 pr-2 pt-2 self-stretch", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  "search-icon": cva("h-[10px] stroke-muted-foreground w-[10px]", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  "search-placeholder": cva("flex-1 font-normal font-sans text-muted-foreground text-sm tracking-normal", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
  divider: cva("bg-border h-px self-stretch", {
    variants: {
      search: {
        false: "",
        true: "",
      },
    },
    defaultVariants: { search: false },
  }),
};

/** `cva` tipizza i valori "true"/"false" come booleani: l'editor passa stringhe, qui diventano booleani. */
const multiselectPanelBooleans = (props: MultiselectPanelAxes = {}) => ({ ...props, search: props.search === undefined ? undefined : props.search === "true" });

export const multiselectPanelStyles = {
  root: (props?: MultiselectPanelAxes): string => multiselectPanelCva.root(multiselectPanelBooleans(props)),
  options: (props?: MultiselectPanelAxes): string => multiselectPanelCva.options(multiselectPanelBooleans(props)),
  option: (props?: MultiselectPanelAxes): string => multiselectPanelCva.option(multiselectPanelBooleans(props)),
  empty: (props?: MultiselectPanelAxes): string => multiselectPanelCva.empty(multiselectPanelBooleans(props)),
  "empty-label": (props?: MultiselectPanelAxes): string => multiselectPanelCva["empty-label"](multiselectPanelBooleans(props)),
  search: (props?: MultiselectPanelAxes): string => multiselectPanelCva.search(multiselectPanelBooleans(props)),
  "search-icon": (props?: MultiselectPanelAxes): string => multiselectPanelCva["search-icon"](multiselectPanelBooleans(props)),
  "search-placeholder": (props?: MultiselectPanelAxes): string => multiselectPanelCva["search-placeholder"](multiselectPanelBooleans(props)),
  divider: (props?: MultiselectPanelAxes): string => multiselectPanelCva.divider(multiselectPanelBooleans(props)),
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const multiselectPanelInstances = {
  option: (_axes: MultiselectPanelAxes = {}): OptionAxes => ({}),
};
