// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { Chip } from "../chip/Chip";
import { type MultiselectTriggerAxes, multiselectTriggerInstances, multiselectTriggerStyles as s } from "./MultiselectTrigger.styles";

export type MultiselectTriggerFields = {
  readonly placeholder?: string;
  readonly selected: readonly (string)[];
};

export type MultiselectTriggerProps = Omit<ComponentProps<"div">, keyof MultiselectTriggerAxes | keyof MultiselectTriggerFields> & MultiselectTriggerAxes & MultiselectTriggerFields;

export function MultiselectTrigger({ className, size, placeholder, selected, ...props }: MultiselectTriggerProps) {
  const axes = { size };
  return (
    <div data-slot="multiselect-trigger" className={cn(s.root(axes), className)} {...props}>
      <div data-slot="selected" className={s.selected(axes)}>
        {Array.from({ length: 2 }, (_, i) => (
          <Chip removable key={i} className={s.chip(axes)} {...multiselectTriggerInstances.chip(axes)} label={"label"} />
        ))}
        <Chip className={s.more(axes)} {...multiselectTriggerInstances.more(axes)} label={"label"} />
      </div>
      <div data-slot="chevron" className={s.chevron(axes)} />
      <span data-slot="placeholder" className={s.placeholder(axes)}>{placeholder}</span>
    </div>
  );
}
