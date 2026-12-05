// @generated pds 1 sha256:60bc37bef2d58be5fd1d5c31b2b943400205c15f34e4ccf91e1576fcf892691b — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "badge" (v1). */
export type BadgeAxes = {
  readonly variant?: "default" | "secondary" | "destructive";
  readonly size?: "sm" | "md";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const badgeParts = ["root", "label"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const badgeListParts = [] as const;

export const badgeStyles = {
  root: cva("flex flex-row items-center justify-center pb-1 pt-1 rounded-full", {
    variants: {
      variant: {
        default: "bg-primary",
        secondary: "bg-secondary",
        destructive: "bg-destructive",
      },
      size: {
        sm: "pl-2 pr-2",
        md: "pl-3 pr-3",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }),
  label: cva("font-medium font-sans tracking-normal", {
    variants: {
      variant: {
        default: "text-primary-foreground",
        secondary: "text-secondary-foreground",
        destructive: "text-destructive-foreground",
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }),
};
