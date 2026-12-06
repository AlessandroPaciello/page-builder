// @generated pds 1 sha256:66abf30bc7993c649eefb715cec68b42576385325340e244deca5e9c01c3ed5f — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { StatusPill } from "./StatusPill";

const meta = { title: "Domains/StatusPill", component: StatusPill } satisfies Meta<typeof StatusPill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Backlog: Story = { args: { status: "backlog", label: "label" } };
export const Ready: Story = { args: { status: "ready", label: "label" } };
export const InProgress: Story = { args: { status: "in-progress", label: "label" } };
export const Review: Story = { args: { status: "review", label: "label" } };
export const Done: Story = { args: { status: "done", label: "label" } };
export const Blocked: Story = { args: { status: "blocked", label: "label" } };
export const Dropped: Story = { args: { status: "dropped", label: "label" } };
