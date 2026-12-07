// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { type InputAxes, inputStyles as s } from "./Input.styles";

export type InputFields = {
  readonly placeholder: string;
};

export type InputProps = Omit<ComponentProps<"input">, keyof InputAxes | keyof InputFields> & InputAxes & InputFields;

export function Input({ className, placeholder, ...props }: InputProps) {
  const axes = {};
  return (
    <input data-slot="input" className={cn(s.root(axes), className)} {...props} placeholder={placeholder} />
  );
}
