// @generated pds 1 sha256:fcb9fbf64964b9ee40befc138de7051fce5aa998f61f8fd1c5fb850474398643 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { TicketCard } from "./TicketCard";

const meta = { title: "Domains/TicketCard", component: TicketCard } satisfies Meta<typeof TicketCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { ticketId: "ticketId", issue: "issue", heading: "heading", status: "backlog", statusLabel: "statusLabel", tags: [] } };
