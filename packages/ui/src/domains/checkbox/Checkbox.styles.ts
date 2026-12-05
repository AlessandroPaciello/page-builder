// @generated pds 1 sha256:f8eb605f4655f48bfbacc09f11a1c21c7396a8aff4574701008b118673acab75 — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "checkbox" (v1). */
export type CheckboxAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const checkboxParts = ["root", "check", "dash"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const checkboxListParts = [] as const;

export const checkboxStyles = {
  root: cva("border-(length:--border-width-default) border-primary data-[checked=indeterminate]:bg-primary data-[checked=true]:bg-primary flex flex-row items-center justify-center rounded-sm"),
  check: cva(""),
  dash: cva(""),
};
