import { z } from "zod";

import { defineContract } from "../contract";

/**
 * StatusPill (spike 2.44, bmad-ui): lo stato di un ticket. `status` sceglie
 * colori e glifo (disegnati in Penpot); `label` è il testo, passato da chi usa
 * il componente: lo stato non è mai affidato al solo colore.
 */
export const statusPill = defineContract({
  name: "status-pill",
  version: 1,
  axes: [
    {
      name: "status",
      type: "option",
      values: ["backlog", "ready", "in-progress", "review", "done", "blocked", "dropped"],
      default: "backlog",
    },
  ],
  fields: {
    label: { schema: z.string(), kind: "content" },
  },
});
