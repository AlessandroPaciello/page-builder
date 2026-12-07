// @generated pds 1 sha256:b4e4312f50d2d5881087280a7ade086b05a9ddd5c7609b8601b2a6b9785329c9 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Option } from "./Option";

const meta = { title: "Domains/Option", component: Option } satisfies Meta<typeof Option>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "label" } };
