import { z } from "zod";

import { defineContract } from "../contract";

/**
 * TicketCard (spike 2.44, bmad-ui): un ticket in un elenco. Composizione di
 * `badge` (numero della issue e tag) e `status-pill`: i field dei figli si
 * ripetono qui e il passaggio è nel TSX. `status` ripete i valori dell'asse di
 * `status-pill` (un contratto non può riferirsi all'asse di un altro).
 * `note` è facoltativo: non tutti i ticket aspettano qualcosa.
 */
export const ticketCard = defineContract({
  name: "ticket-card",
  version: 1,
  axes: [],
  fields: {
    ticketId: { schema: z.string(), kind: "content" },
    issue: { schema: z.string(), kind: "content" },
    heading: { schema: z.string(), kind: "content" },
    status: {
      schema: z.enum(["backlog", "ready", "in-progress", "review", "done", "blocked", "dropped"]),
      kind: "content",
    },
    statusLabel: { schema: z.string(), kind: "content" },
    tags: { schema: z.array(z.string()), kind: "content" },
    note: { schema: z.string().optional(), kind: "content" },
  },
});
