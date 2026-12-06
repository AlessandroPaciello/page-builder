// Story scritte a mano (spike 2.44): valori della cella in Penpot, letti il 2026-12-06 (aggiramento di P24).
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "./Badge";

const meta = { title: "Domains/Badge (Penpot)", component: Badge } satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "rischio alto" } };
