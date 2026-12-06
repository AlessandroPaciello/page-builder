// Story scritte a mano (spike 2.44): sono le sole story dei domini in Storybook (main.ts): i valori sono quelli delle celle in Penpot
// («Desgign system Bmad UI»), letti il 2026-12-06. Aggiramento di P24: le story
// `@generated` usano il nome del field come testo. Non si aggiornano da sole.
import type { Meta, StoryObj } from "@storybook/react";

import { StatusPill } from "./StatusPill";

const meta = { title: "Domains/StatusPill", component: StatusPill } satisfies Meta<typeof StatusPill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Backlog: Story = { args: { status: "backlog", label: "backlog" } };
export const Ready: Story = { args: { status: "ready", label: "pronto" } };
export const InProgress: Story = { args: { status: "in-progress", label: "in corso" } };
export const Review: Story = { args: { status: "review", label: "review" } };
export const Done: Story = { args: { status: "done", label: "fatto" } };
export const Blocked: Story = { args: { status: "blocked", label: "bloccato" } };
export const Dropped: Story = { args: { status: "dropped", label: "abbandonato" } };
