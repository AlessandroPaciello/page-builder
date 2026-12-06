import { z } from "zod";

import { defineContract } from "../contract";

/**
 * Button (spike 2.44, bmad-ui): azione in stile link («Apri la scheda
 * ticket →»). Nessun asse: il disegno ha una cella sola. `href` è facoltativo
 * e accetta percorsi interni (`/ticket/3.4`), non solo URL assoluti: con
 * `href` il componente è un link, senza è un pulsante (scelta del TSX).
 */
export const button = defineContract({
  name: "button",
  version: 1,
  axes: [],
  fields: {
    label: { schema: z.string(), kind: "content" },
    href: { schema: z.string().optional(), kind: "content" },
  },
});
