// Scaffold di pds: da qui in poi questo file è dello sviluppatore e la rigenerazione non lo tocca.
import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";
import { Option } from "../option/Option";
import { type MultiselectPanelAxes, multiselectPanelInstances, multiselectPanelStyles as s } from "./MultiselectPanel.styles";

export type MultiselectPanelFields = {
  readonly options: readonly (string)[];
  readonly searchPlaceholder?: string;
  readonly emptyLabel?: string;
};

export type MultiselectPanelProps = Omit<ComponentProps<"div">, keyof MultiselectPanelAxes | keyof MultiselectPanelFields> & MultiselectPanelAxes & MultiselectPanelFields;

export function MultiselectPanel({ className, search, options, searchPlaceholder, emptyLabel, ...props }: MultiselectPanelProps) {
  const axes = { search };
  return (
    <div data-slot="multiselect-panel" className={cn(s.root(axes), className)} {...props}>
      <div data-slot="options" className={s.options(axes)}>
        {Array.from({ length: 4 }, (_, i) => (
          <Option key={i} className={s.option(axes)} {...multiselectPanelInstances.option(axes)} label={"label"} />
        ))}
      </div>
      <div data-slot="empty" className={s.empty(axes)}>
        <label data-slot="empty-label" className={s["empty-label"](axes)}>{emptyLabel}</label>
      </div>
      <div data-slot="search" className={s.search(axes)}>
        <div data-slot="search-icon" className={s["search-icon"](axes)} />
        <span data-slot="search-placeholder" className={s["search-placeholder"](axes)}>{searchPlaceholder}</span>
      </div>
      <div data-slot="divider" className={s.divider(axes)} />
    </div>
  );
}
