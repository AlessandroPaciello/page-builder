// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { Checkbox } from "../checkbox/Checkbox";
import { type OptionAxes, optionInstances, optionStyles as s } from "./Option.styles";

export type OptionFields = {
  readonly label: string;
};

export type OptionProps = Omit<ComponentProps<"div">, keyof OptionAxes | keyof OptionFields> & OptionAxes & OptionFields;

export function Option({ className, label, ...props }: OptionProps) {
  const axes = {};
  return (
    <div data-slot="option" className={cn(s.root(axes), className)} {...props}>
      <Checkbox className={s.checkbox(axes)} {...optionInstances.checkbox(axes)} />
      <label data-slot="label" className={s.label(axes)}>{label}</label>
    </div>
  );
}
