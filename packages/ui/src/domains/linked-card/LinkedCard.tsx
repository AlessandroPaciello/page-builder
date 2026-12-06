// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { Button } from "../button/Button";
import { StatusPill } from "../status-pill/StatusPill";
import { type LinkedCardAxes, linkedCardInstances, linkedCardStyles as s } from "./LinkedCard.styles";

export type LinkedCardFields = {
  readonly caption: string;
  readonly position?: string;
  readonly status?: "backlog" | "ready" | "in-progress" | "review" | "done" | "blocked" | "dropped";
  readonly statusLabel?: string;
  readonly blocked?: boolean;
  readonly blockedLabel?: string;
  readonly message?: string;
  readonly actionLabel: string;
  readonly actionHref?: string;
};

export type LinkedCardProps = Omit<ComponentProps<"div">, keyof LinkedCardAxes | keyof LinkedCardFields> & LinkedCardAxes & LinkedCardFields;

/**
 * Le parti seguono `linked`: lo scaffold di pds le rende tutte in entrambe le
 * varianti e mette `message` dopo `action` (spike 2.44, P30). Il passaggio dei
 * field ai figli è qui (AD-5).
 */
export function LinkedCard({ className, linked, caption, position, status, statusLabel, blocked, blockedLabel, message, actionLabel, actionHref, ...props }: LinkedCardProps) {
  const axes = { linked };
  const isLinked = (linked ?? "true") === "true";
  return (
    <div data-slot="linked-card" className={cn(s.root(axes), className)} {...props}>
      <span data-slot="caption" className={s.caption(axes)}>
        {caption}
      </span>
      {isLinked ? (
        <>
          {position !== undefined ? (
            <span data-slot="position" className={s.position(axes)}>
              {position}
            </span>
          ) : null}
          <div data-slot="states" className={s.states(axes)}>
            {status !== undefined ? (
              <StatusPill className={s.status(axes)} {...linkedCardInstances.status(axes)} status={status} label={statusLabel ?? ""} />
            ) : null}
            {blocked ? <StatusPill className={s.blocked(axes)} {...linkedCardInstances.blocked(axes)} label={blockedLabel ?? ""} /> : null}
          </div>
        </>
      ) : (
        <span data-slot="message" className={s.message(axes)}>
          {message}
        </span>
      )}
      <Button className={s.action(axes)} {...linkedCardInstances.action(axes)} label={actionLabel} href={actionHref} />
    </div>
  );
}
