// @generated pds 1 sha256:fca4c89632031d096929ba755717487944235972c796b18a9b6f79ea3c3db1b4 — non modificare a mano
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
        backlog: "bg-status-backlog border-slate-300",
        ready: "bg-status-ready border-sky-300",
        "in-progress": "bg-status-in-progress border-amber-300",
        review: "bg-status-review border-violet-300",
        done: "bg-status-done border-green-300",
        blocked: "bg-status-blocked border-red-600",
        dropped: "bg-status-dropped border-zinc-200",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
  icon: cva("font-medium font-sans text-small", {
    variants: {
      status: {
        backlog: "text-status-backlog-foreground",
        ready: "text-status-ready-foreground",
        "in-progress": "text-status-in-progress-foreground",
        review: "text-status-review-foreground",
        done: "text-status-done-foreground",
        blocked: "text-status-blocked-foreground",
        dropped: "text-status-dropped-foreground",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
  label: cva("font-medium font-sans text-small", {
    variants: {
      status: {
        backlog: "text-status-backlog-foreground",
        ready: "text-status-ready-foreground",
        "in-progress": "text-status-in-progress-foreground",
        review: "text-status-review-foreground",
        done: "text-status-done-foreground",
        blocked: "text-status-blocked-foreground",
        dropped: "text-status-dropped-foreground",
      },
    },
    defaultVariants: { status: "backlog" },
  }),
};
