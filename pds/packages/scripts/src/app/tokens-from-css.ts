import { tokensFromCss } from "../core";
import type { Ports } from "./ports";

/** `tokens_from_css`: il seme dopo il default di Tailwind → set, temi e avvisi. Non scrive e non usa la configurazione. */
export async function runTokensFromCss({ project }: Pick<Ports, "project">, { css }: { readonly css: string }) {
  const { sets, themes, warnings } = tokensFromCss(project.tailwindThemeCss(), css);
  return { sets, themes, warnings };
}
