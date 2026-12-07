// @generated pds 1 sha256:eded6f4c6c8d48b9be8e6da98430674d7158d9d03c310958983e732c3fe2ee87 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Checkbox } from "./Checkbox";

const meta = { title: "Domains/Checkbox", component: Checkbox } satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: [(Story) => <div style={{ width: 16 }}><Story /></div>], args: {  } };
