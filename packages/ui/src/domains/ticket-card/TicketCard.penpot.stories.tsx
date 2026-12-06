// Story scritte a mano (spike 2.44): sono le sole story dei domini in Storybook (main.ts): valori della cella in Penpot (testi, varianti
// delle istanze annidate e larghezza), letti il 2026-12-06. Aggiramento di P24.
import type { Meta, StoryObj } from "@storybook/react";

import { TicketCard } from "./TicketCard";

const meta = {
  title: "Domains/TicketCard",
  component: TicketCard,
  // La cella in Penpot è larga 240 px: la card è fluida e prende la larghezza del contenitore.
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TicketCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    ticketId: "3.4",
    issue: "#42",
    heading: "Pannello proprietà del blocco",
    status: "in-progress",
    statusLabel: "in corso",
    tags: ["rischio alto", "HITL"],
    note: "⏳ aspetta 3.2",
  },
};
