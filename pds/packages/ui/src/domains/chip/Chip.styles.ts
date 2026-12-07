// @generated pds 1 sha256:fad45e412eac54fed1c096d9a9fd6764cb00b472637f156a028efbbd49be9d9e — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "chip" (v1). */
export type ChipAxes = {
  readonly size?: "md" | "sm";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const chipParts = ["root", "label", "icon-x"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const chipListParts = [] as const;

export const chipStyles = {
  root: cva("bg-secondary flex flex-row gap-x-1 items-center rounded-sm", {
    variants: {
      size: {
        md: "pb-1 pl-2 pr-2 pt-1",
        sm: "overflow-hidden pb-0 pl-1 pr-1 pt-0",
      },
    },
    defaultVariants: { size: "md" },
  }),
  label: cva("font-medium font-sans text-secondary-foreground tracking-normal", {
    variants: {
      size: {
        md: "text-sm",
        sm: "text-xs",
      },
    },
    defaultVariants: { size: "md" },
  }),
  "icon-x": cva("", {
    variants: {
      size: {
        md: "",
        sm: "",
      },
    },
    defaultVariants: { size: "md" },
  }),
};
