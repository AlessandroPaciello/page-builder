// @generated pds 1 sha256:23c06deb214bf8f5a2efffb952c1cd62fbbcbaf23601be3550b6bc8efd947a57 — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "button" (v1). */
export type ButtonAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const buttonParts = ["root", "label", "icon"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const buttonListParts = [] as const;

export const buttonStyles = {
  root: cva("flex flex-row gap-x-1 items-center pb-2 pl-3 pr-3 pt-2 rounded-md"),
  label: cva("font-sans font-semibold text-body text-muted-foreground"),
  icon: cva("font-sans font-semibold text-body text-muted-foreground"),
};
