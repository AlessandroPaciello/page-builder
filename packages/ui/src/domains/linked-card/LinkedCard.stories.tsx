// @generated pds 1 sha256:9c3cd88ff9ac9cba0434280318138ae599c7ec25297ef828a700c61bc3cd330c — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { LinkedCard } from "./LinkedCard";

const meta = { title: "Domains/LinkedCard", component: LinkedCard } satisfies Meta<typeof LinkedCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const True: Story = { args: { linked: "true", caption: "caption", actionLabel: "actionLabel" } };
export const False: Story = { args: { linked: "false", caption: "caption", actionLabel: "actionLabel" } };
