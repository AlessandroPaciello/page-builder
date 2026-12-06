// @generated pds 1 sha256:02153d0f35aed75aa056f9cc20a4fee8dc0d48000014eca819a8bc27ebfd0063 — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "badge" (v1). */
export type BadgeAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const badgeParts = ["root", "label"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const badgeListParts = [] as const;

export const badgeStyles = {
  root: cva("bg-secondary flex flex-row items-center pb-1 pl-2 pr-2 pt-1 rounded-sm"),
  label: cva("font-medium font-mono text-muted-foreground text-small"),
};
