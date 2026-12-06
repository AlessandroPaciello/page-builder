// Story scritte a mano (spike 2.44), nello stesso gruppo delle story @generated: valori delle due celle in Penpot (testi,
// varianti delle istanze annidate, larghezze), letti il 2026-12-06. Aggiramento
// di P24. Gli `href` non vengono da Penpot: sono valori d'esempio.
import type { Meta, StoryObj } from "@storybook/react";

import { LinkedCard } from "./LinkedCard";

const meta = { title: "Domains/LinkedCard", component: LinkedCard } satisfies Meta<typeof LinkedCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const CollegataPenpot: Story = {
  args: {
    linked: "true",
    caption: "COLLEGATA A",
    position: "Epic 3 · Editor  ›  Story 3.4",
    status: "in-progress",
    statusLabel: "in corso",
    blocked: true,
    blockedLabel: "bloccato",
    actionLabel: "Apri la scheda ticket",
    actionHref: "/ticket/3.4",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 181 }}>
        <Story />
      </div>
    ),
  ],
};

export const NessunTicketPenpot: Story = {
  args: {
    linked: "false",
    caption: "COLLEGATA A",
    message: "Nessun ticket collegato a questa issue.",
    actionLabel: "Vai a Manutenzione GitHub",
    actionHref: "/manutenzione",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 224 }}>
        <Story />
      </div>
    ),
  ],
};
