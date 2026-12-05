import { z } from "zod";

import { defineContract } from "../contract";

/**
 * Button (ricetta shadcn base + Base UI Button). Due assi `option` — `variant`
 * e `size` — e la `label`. `href` è facoltativo: se c'è, il componente rende un
 * link con l'aspetto del bottone (la scelta dell'elemento è nel TSX). L'icona
 * `icon-left` è una parte disegnata in Penpot, non un field; gli stati sono
 * l'asse di rendering `state`. Serve al footer del Dialog, che ne annida le istanze.
 */
export const button = defineContract({
  name: "button",
  version: 1,
  axes: [
    {
      name: "variant",
      type: "option",
      values: ["default", "secondary", "outline", "ghost", "destructive", "link"],
      default: "default",
    },
    { name: "size", type: "option", values: ["sm", "md", "lg"], default: "md" },
  ],
  fields: {
    label: { schema: z.string(), kind: "content" },
    href: { schema: z.url().optional(), kind: "content" },
  },
});
