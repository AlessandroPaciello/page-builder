import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/** Il default di Tailwind (`tailwindcss/theme.css` installato), anteposto al seme da `tokens_from_css`. */
export function readTailwindDefaultCss(): string {
  return readFileSync(require.resolve("tailwindcss/theme.css"), "utf8");
}
