// Story scritte a mano (spike 2.44): sono le sole story dei domini in Storybook (main.ts): valori della cella in Penpot, letti il 2026-12-06 (aggiramento di P24).
// `href` non viene da Penpot (un link non si disegna): è un valore d'esempio.
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./Button";

const meta = { title: "Domains/Button", component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Apri la scheda ticket", href: "/ticket/3.4" } };
