import { z } from "zod";

import { defineContract } from "../contract";

/**
 * Dialog (ricetta shadcn base + Base UI Dialog + APG Modal Dialog). Un
 * componente, non una sezione: il body è un testo (`bodyText`), non uno slot.
 * Assi `option`: `size` (larghezza del pannello) e `closeButton` (la X).
 * Il footer annida due istanze di `button`: `cancelLabel` e `confirmLabel`
 * arrivano ai Button dal TSX (AD-5). Il titolo è `heading`, non `title`
 * (attributo HTML globale). L'apertura non è nel contratto.
 */
export const dialog = defineContract({
  name: "dialog",
  version: 1,
  axes: [
    { name: "size", type: "option", values: ["sm", "md", "lg"], default: "md" },
    { name: "closeButton", type: "option", values: ["true", "false"], default: "true" },
  ],
  fields: {
    heading: { schema: z.string(), kind: "content" },
    description: { schema: z.string(), kind: "content" },
    bodyText: { schema: z.string(), kind: "content" },
    cancelLabel: { schema: z.string(), kind: "content" },
    confirmLabel: { schema: z.string(), kind: "content" },
  },
});
