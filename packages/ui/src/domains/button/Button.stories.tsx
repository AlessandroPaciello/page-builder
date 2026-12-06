// @generated pds 1 sha256:408afb0a57d967a24230b5c3e3184df842635944cf14a43d93a69cc96765e652 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./Button";

const meta = { title: "Domains/Button", component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "label" } };
