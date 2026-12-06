// @generated pds 1 sha256:880745678949b679ec70ea2f0e77428a472ab5b92b153e5f790d88e52788dba9 — non modificare a mano
import { cva } from "class-variance-authority";

import type { ButtonAxes } from "../button/Button.styles";
import type { StatusPillAxes } from "../status-pill/StatusPill.styles";

/** Assi `option` del contratto "linked-card" (v1). */
export type LinkedCardAxes = {
  readonly linked?: "true" | "false";
};

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const linkedCardParts = ["root", "caption", "position", "states", "status", "blocked", "action", "message"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const linkedCardListParts = [] as const;

const linkedCardCva = {
  root: cva("bg-secondary border-(length:--border-width-default) border-wf-accent flex flex-col gap-y-2 items-start pb-3 pl-3 pr-3 pt-3 rounded-lg", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  caption: cva("font-bold font-sans text-micro text-muted-foreground", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  position: cva("font-sans font-semibold text-body text-foreground", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  states: cva("flex flex-row gap-x-1 items-center", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  status: cva("", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  blocked: cva("", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  action: cva("", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
  message: cva("font-normal font-sans text-caption text-muted-foreground", {
    variants: {
      linked: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { linked: true },
  }),
};

/** `cva` tipizza i valori "true"/"false" come booleani: l'editor passa stringhe, qui diventano booleani. */
const linkedCardBooleans = (props: LinkedCardAxes = {}) => ({ ...props, linked: props.linked === undefined ? undefined : props.linked === "true" });

export const linkedCardStyles = {
  root: (props?: LinkedCardAxes): string => linkedCardCva.root(linkedCardBooleans(props)),
  caption: (props?: LinkedCardAxes): string => linkedCardCva.caption(linkedCardBooleans(props)),
  position: (props?: LinkedCardAxes): string => linkedCardCva.position(linkedCardBooleans(props)),
  states: (props?: LinkedCardAxes): string => linkedCardCva.states(linkedCardBooleans(props)),
  status: (props?: LinkedCardAxes): string => linkedCardCva.status(linkedCardBooleans(props)),
  blocked: (props?: LinkedCardAxes): string => linkedCardCva.blocked(linkedCardBooleans(props)),
  action: (props?: LinkedCardAxes): string => linkedCardCva.action(linkedCardBooleans(props)),
  message: (props?: LinkedCardAxes): string => linkedCardCva.message(linkedCardBooleans(props)),
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const linkedCardInstances = {
  status: (_axes: LinkedCardAxes = {}): StatusPillAxes => ({ status: "in-progress" }),
  blocked: (_axes: LinkedCardAxes = {}): StatusPillAxes => ({ status: "blocked" }),
  action: (_axes: LinkedCardAxes = {}): ButtonAxes => ({}),
};
