// @generated pds 1 sha256:9f2f115b29ad3670d0c856c5975beac5962518a2da2a9b1a16864a215903f0c2 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "./Badge";

const meta = { title: "Domains/Badge", component: Badge } satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "label" } };
