// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { MultiselectPanel } from "../multiselect-panel/MultiselectPanel";
import { MultiselectTrigger } from "../multiselect-trigger/MultiselectTrigger";
import { type MultiselectAxes, multiselectInstances, multiselectStyles as s } from "./Multiselect.styles";

export type MultiselectFields = {
  readonly helper?: string;
  readonly placeholder?: string;
  readonly selected: readonly (string)[];
  readonly options: readonly (string)[];
  readonly searchPlaceholder?: string;
  readonly emptyLabel?: string;
};

export type MultiselectProps = Omit<ComponentProps<"div">, keyof MultiselectAxes | keyof MultiselectFields> & MultiselectAxes & MultiselectFields;

export function Multiselect({ className, size, search, helper, placeholder, selected, options, searchPlaceholder, emptyLabel, ...props }: MultiselectProps) {
  const axes = { size, search };
  return (
    <div data-slot="multiselect" className={cn(s.root(axes), className)} {...props}>
      <MultiselectTrigger className={s.trigger(axes)} {...multiselectInstances.trigger(axes)} selected={[]} />
      <span data-slot="helper" className={s.helper(axes)}>{helper}</span>
      <MultiselectPanel className={s.panel(axes)} {...multiselectInstances.panel(axes)} options={[]} />
    </div>
  );
}
