// @generated pds 1 sha256:f54ea8607298d7c0a5539b74b43c31910256785d54b7a123eb8100a2e3c62aa8 — non modificare a mano
import { cva } from "class-variance-authority";

import type { BadgeAxes } from "../badge/Badge.styles";
import type { StatusPillAxes } from "../status-pill/StatusPill.styles";

/** Assi `option` del contratto "ticket-card" (v1). */
export type TicketCardAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const ticketCardParts = ["root", "head", "ticket-id", "issue", "heading", "meta", "status", "tags", "tag", "note"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const ticketCardListParts = ["tag"] as const;

export const ticketCardStyles = {
  root: cva("bg-card border-(length:--border-width-default) border-border flex flex-col gap-y-2 items-start pb-3 pl-3 pr-3 pt-3 rounded-lg"),
  head: cva("flex flex-row gap-x-2 items-center justify-between self-stretch"),
  "ticket-id": cva("font-mono font-normal text-muted-foreground text-small"),
  issue: cva(""),
  heading: cva("font-sans font-semibold text-body text-foreground"),
  meta: cva("flex flex-row gap-x-1 items-center"),
  status: cva(""),
  tags: cva("flex flex-row flex-wrap gap-x-1 gap-y-1 items-center"),
  tag: cva(""),
  note: cva("font-normal font-sans text-muted-foreground text-small"),
};

/** Le props di variante delle istanze annidate, per gli assi del componente. */
export const ticketCardInstances = {
  issue: (_axes: TicketCardAxes = {}): BadgeAxes => ({}),
  status: (_axes: TicketCardAxes = {}): StatusPillAxes => ({ status: "in-progress" }),
  tag: (_axes: TicketCardAxes = {}): BadgeAxes => ({}),
};
