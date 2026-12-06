// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import { Ban, Circle, CircleCheck, CircleDot, CircleX, Contrast, Eye, type LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type StatusPillAxes, statusPillStyles as s } from "./StatusPill.styles";

export type StatusPillFields = {
  readonly label: string;
};

export type StatusPillProps = Omit<ComponentProps<"div">, keyof StatusPillAxes | keyof StatusPillFields> & StatusPillAxes & StatusPillFields;

type Status = NonNullable<StatusPillAxes["status"]>;

/**
 * L'icona di ogni stato (Lucide), al posto del glifo disegnato in Penpot: pds
 * non porta in codice il testo fisso per variante (spike 2.44, P21). È
 * decorativa: il significato lo porta l'etichetta, così lo stato non è mai
 * affidato al solo colore.
 */
const STATUS_ICON: Readonly<Record<Status, LucideIcon>> = {
  backlog: Circle,
  ready: CircleDot,
  "in-progress": Contrast,
  review: Eye,
  done: CircleCheck,
  blocked: Ban,
  dropped: CircleX,
};

export function StatusPill({ className, status, label, ...props }: StatusPillProps) {
  const axes = { status };
  const Icon = STATUS_ICON[status ?? "backlog"];
  return (
    // inline-flex: in Penpot la pillola è hug, il generato dà `flex` (spike 2.44, P26).
    <div data-slot="status-pill" className={cn(s.root(axes), "inline-flex", className)} {...props}>
      <Icon data-slot="icon" aria-hidden="true" className={cn(s.icon(axes), "size-3 shrink-0")} />
      {/* span, non label: un'etichetta di stato non è legata a un controllo (P23). line-through: disegnato in Penpot su dropped, perso dal generato (P22). */}
      <span data-slot="label" className={cn(s.label(axes), status === "dropped" && "line-through")}>
        {label}
      </span>
    </div>
  );
}
