// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type ButtonAxes, buttonStyles as s } from "./Button.styles";

export type ButtonFields = {
  readonly label: string;
  readonly href?: string;
};

export type ButtonProps = Omit<ComponentProps<"button">, keyof ButtonAxes | keyof ButtonFields> & ButtonAxes & ButtonFields;

/**
 * Con `href` è un link (`<a>`), senza è un pulsante (`<button type="button">`).
 * L'icona è Lucide (pds non porta in codice il glifo disegnato, spike 2.44 P21)
 * ed è decorativa: il nome accessibile è l'etichetta.
 */
export function Button({ className, label, href, type, ...props }: ButtonProps) {
  const axes = {};
  const content = (
    <>
      {/* span, non label (P23); underline disegnato in Penpot, perso dal generato (P22). */}
      <span data-slot="label" className={cn(s.label(axes), "underline")}>
        {label}
      </span>
      <ArrowRight data-slot="icon" aria-hidden="true" className={cn(s.icon(axes), "size-3.5 shrink-0")} />
    </>
  );
  // inline-flex: in Penpot il Button è hug, il generato dà `flex` (P26).
  const root = cn(s.root(axes), "inline-flex", className);
  return href !== undefined ? (
    <a data-slot="button" href={href} className={root}>
      {content}
    </a>
  ) : (
    <button data-slot="button" type={type ?? "button"} className={root} {...props}>
      {content}
    </button>
  );
}
