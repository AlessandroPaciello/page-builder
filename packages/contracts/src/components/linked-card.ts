import { z } from "zod";

import { defineContract } from "../contract";

/**
 * LinkedCard (spike 2.44, bmad-ui): il riquadro «Collegata a» della vista
 * issue. `linked` distingue la issue con un ticket da quella senza: dipende dai
 * dati, quindi per la skill sarebbe un asse di rendering, ma quelli si
 * dichiarano solo nel codice di pds (`RENDERING_AXES`) — qui è un asse
 * `option`. I field il cui layer esiste in una sola cella sono facoltativi.
 * `status` ripete i valori dell'asse di `status-pill`.
 */
export const linkedCard = defineContract({
  name: "linked-card",
  version: 1,
  axes: [{ name: "linked", type: "option", values: ["true", "false"], default: "true" }],
  fields: {
    caption: { schema: z.string(), kind: "content" },
    position: { schema: z.string().optional(), kind: "content" },
    status: {
      schema: z.enum(["backlog", "ready", "in-progress", "review", "done", "blocked", "dropped"]).optional(),
      kind: "content",
    },
    statusLabel: { schema: z.string().optional(), kind: "content" },
    blocked: { schema: z.boolean().default(false), kind: "content" },
    blockedLabel: { schema: z.string().optional(), kind: "content" },
    message: { schema: z.string().optional(), kind: "content" },
    actionLabel: { schema: z.string(), kind: "content" },
    actionHref: { schema: z.string().optional(), kind: "content" },
  },
});
