// @generated pds 1 sha256:bb46e02968f9cc1a2a37865f44d867bf3dfca30baf1d440cbdbe28c999fc20fe — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "status-pill" (v1). */
export type StatusPillAxes = {
  readonly status?: "backlog" | "ready" | "in-progress" | "review" | "done" | "blocked" | "dropped";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const statusPillParts = ["root", "icon", "label"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const statusPillListParts = [] as const;

export const statusPillStyles = {
  root: cva("border-(length:--border-width-default) flex flex-row gap-x-1 items-center pb-1 pl-2 pr-2 pt-1 rounded-full", {
    variants: {
      status: {
        backlog: "bg-background border-border",
        ready: "bg-background border-ring",
        "in-progress": "bg-secondary border-ring",
        review: "bg-secondary border-muted-foreground",
        done: "bg-accent border-accent",
        blocked: "bg-primary border-primary",
        dropped: "bg-background border-border",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
  icon: cva("font-medium font-sans text-small", {
    variants: {
      status: {
        backlog: "text-foreground",
        ready: "text-foreground",
        "in-progress": "text-foreground",
        review: "text-foreground",
        done: "text-accent-foreground",
        blocked: "text-primary-foreground",
        dropped: "text-muted-foreground",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
  label: cva("font-medium font-sans text-small", {
    variants: {
      status: {
        backlog: "text-foreground",
        ready: "text-foreground",
        "in-progress": "text-foreground",
        review: "text-foreground",
        done: "text-accent-foreground",
        blocked: "text-primary-foreground",
        dropped: "text-muted-foreground",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
};
