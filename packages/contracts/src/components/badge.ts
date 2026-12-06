import { z } from "zod";

import { defineContract } from "../contract";

/**
 * Badge (spike 2.44, bmad-ui): un'etichetta breve in monospazio (numero
 * della issue, rischio, HITL). Nessun asse: il disegno ha una cella sola.
 */
export const badge = defineContract({
  name: "badge",
  version: 1,
  axes: [],
  fields: {
    label: { schema: z.string(), kind: "content" },
  },
});
