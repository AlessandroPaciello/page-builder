// Story scritte a mano (spike 2.44), nello stesso gruppo delle story @generated: valori della cella in Penpot, letti il 2026-12-06 (aggiramento di P24).
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "./Badge";

const meta = { title: "Domains/Badge", component: Badge } satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Penpot: Story = { args: { label: "rischio alto" } };
