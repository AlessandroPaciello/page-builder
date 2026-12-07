// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type CheckboxAxes, checkboxStyles as s } from "./Checkbox.styles";

export type CheckboxFields = Record<never, never>;

export type CheckboxProps = Omit<ComponentProps<"div">, keyof CheckboxAxes | keyof CheckboxFields> & CheckboxAxes & CheckboxFields;

export function Checkbox({ className, ...props }: CheckboxProps) {
  const axes = {};
  return (
    <div data-slot="checkbox" className={cn(s.root(axes), className)} {...props}>
      <div data-slot="check" className={s.check(axes)} />
      <div data-slot="dash" className={s.dash(axes)} />
    </div>
  );
}
