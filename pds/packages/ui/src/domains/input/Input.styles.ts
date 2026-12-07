// @generated pds 1 sha256:8d1694c3dfb3c753a0b51f429abd47a7e3e40b61f374d09021e8a6a7449f84d6 — non modificare a mano
import { cva } from "class-variance-authority";

/** Assi `option` del contratto "input" (v1). */
export type InputAxes = Record<never, never>;

/** Le parti: la chiave è il `data-slot` dell'elemento nel TSX. */
export const inputParts = ["root"] as const;

/** Le parti che si ripetono (un `.map` nel TSX, una `cva` sola). */
export const inputListParts = [] as const;

export const inputStyles = {
  root: cva("[&:is(:disabled,[data-disabled],[aria-disabled=true])]:opacity-(--opacity-disabled) [&[aria-invalid=true]]:border-destructive bg-background border-(length:--border-width-default) border-input flex flex-row focus-visible:border-ring hover:bg-accent items-center pb-2 pl-3 placeholder:font-normal placeholder:font-sans placeholder:text-muted-foreground placeholder:text-sm placeholder:tracking-normal pr-3 pt-2 rounded-md"),
};
