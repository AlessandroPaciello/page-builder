// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type BadgeAxes, badgeStyles as s } from "./Badge.styles";

export type BadgeFields = {
  readonly label: string;
};

export type BadgeProps = Omit<ComponentProps<"div">, keyof BadgeAxes | keyof BadgeFields> & BadgeAxes & BadgeFields;

export function Badge({ className, label, ...props }: BadgeProps) {
  const axes = {};
  return (
    // inline-flex: in Penpot il Badge è hug, il generato dà `flex` (spike 2.44, P26).
    <div data-slot="badge" className={cn(s.root(axes), "inline-flex", className)} {...props}>
      {/* span, non label: un'etichetta non legata a un controllo (P23). */}
      <span data-slot="label" className={s.label(axes)}>
        {label}
      </span>
    </div>
  );
}
