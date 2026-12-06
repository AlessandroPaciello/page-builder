// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type StatusPillAxes, statusPillStyles as s } from "./StatusPill.styles";

export type StatusPillFields = {
  readonly label: string;
};

export type StatusPillProps = Omit<ComponentProps<"div">, keyof StatusPillAxes | keyof StatusPillFields> & StatusPillAxes & StatusPillFields;

export function StatusPill({ className, status, label, ...props }: StatusPillProps) {
  const axes = { status };
  return (
    <div data-slot="status-pill" className={cn(s.root(axes), className)} {...props}>
      <span data-slot="icon" className={s.icon(axes)} />
      <label data-slot="label" className={s.label(axes)}>{label}</label>
    </div>
  );
}
