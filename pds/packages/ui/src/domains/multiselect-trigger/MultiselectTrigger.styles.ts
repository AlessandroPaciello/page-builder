// @generated pds 1 sha256:273da89506087359b38d322c5015484dd882bb80220b93aba0f71d97d2afb2fc — non modificare a mano
import { cva } from "class-variance-authority";

import type { ChipAxes } from "../chip/Chip.styles";

/** Assi `option` del contratto "multiselect-trigger" (v1). */
export type MultiselectTriggerAxes = {
  readonly size?: "md" | "sm";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const multiselectTriggerParts = ["root", "selected", "chip", "more", "chevron", "placeholder"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const multiselectTriggerListParts = ["chip"] as const;

export const multiselectTriggerStyles = {
  root: cva("[&:is(:disabled,[data-disabled],[aria-disabled=true])]:opacity-(--opacity-disabled) [&[aria-invalid=true]]:border-destructive bg-background border-(length:--border-width-default) border-input flex flex-row focus-visible:border-ring gap-x-1 hover:bg-accent items-center rounded-md", {
    variants: {
      size: {
        md: "pb-2 pl-3 pr-3 pt-2",
        sm: "pb-1 pl-2 pr-2 pt-1",
      },
    },
    defaultVariants: { size: "md" },
  }),
  selected: cva("flex flex-1 flex-row flex-wrap gap-x-1 gap-y-1 items-center", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
  chip: cva("", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
  more: cva("", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
  chevron: cva("h-1 stroke-muted-foreground w-2", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
  placeholder: cva("", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
};

const multiselectTriggerChipInstances: Readonly<Record<string, ChipAxes>> = {
  "md": { size: "md" },
  "sm": { size: "sm" },
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const multiselectTriggerInstances = {
  chip: (axes: MultiselectTriggerAxes = {}): ChipAxes => multiselectTriggerChipInstances[[axes.size ?? "md"].join("|")] ?? {},
  more: (_axes: MultiselectTriggerAxes = {}): ChipAxes => ({}),
};
