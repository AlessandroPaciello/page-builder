// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { Badge } from "../badge/Badge";
import { StatusPill } from "../status-pill/StatusPill";
import { type TicketCardAxes, ticketCardInstances, ticketCardStyles as s } from "./TicketCard.styles";

export type TicketCardFields = {
  readonly ticketId: string;
  readonly issue: string;
  readonly heading: string;
  readonly status: "backlog" | "ready" | "in-progress" | "review" | "done" | "blocked" | "dropped";
  readonly statusLabel: string;
  readonly tags: readonly (string)[];
  readonly note?: string;
};

export type TicketCardProps = Omit<ComponentProps<"div">, keyof TicketCardAxes | keyof TicketCardFields> & TicketCardAxes & TicketCardFields;

/**
 * Il passaggio dei field ai figli è qui (AD-5): lo scaffold di pds lascia
 * `label={"label"}` sulle istanze e un numero fisso di tag (spike 2.44, P29).
 */
export function TicketCard({ className, ticketId, issue, heading, status, statusLabel, tags, note, ...props }: TicketCardProps) {
  const axes = {};
  return (
    <div data-slot="ticket-card" className={cn(s.root(axes), className)} {...props}>
      <div data-slot="head" className={s.head(axes)}>
        <span data-slot="ticket-id" className={s["ticket-id"](axes)}>
          {ticketId}
        </span>
        <Badge className={s.issue(axes)} {...ticketCardInstances.issue(axes)} label={issue} />
      </div>
      <h3 data-slot="heading" className={s.heading(axes)}>
        {heading}
      </h3>
      <div data-slot="meta" className={s.meta(axes)}>
        <StatusPill className={s.status(axes)} {...ticketCardInstances.status(axes)} status={status} label={statusLabel} />
      </div>
      {/* Riga dedicata ai tag (disegnata in Penpot, wrap + gap 4): senza tag non c'è. */}
      {tags.length > 0 ? (
        <div data-slot="tags" className={s.tags(axes)}>
          {tags.map((tag) => (
            <Badge key={tag} className={s.tag(axes)} {...ticketCardInstances.tag(axes)} label={tag} />
          ))}
        </div>
      ) : null}
      {note !== undefined ? (
        <span data-slot="note" className={s.note(axes)}>
          {note}
        </span>
      ) : null}
    </div>
  );
}
