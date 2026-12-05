// @generated pds 1 sha256:49f4346b9906d69ac10852bac8be494a255f5d2a59617b97704cdf359f5fa986 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Multiselect } from "./Multiselect";

const meta = { title: "Domains/Multiselect", component: Multiselect } satisfies Meta<typeof Multiselect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MdFalse: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", search: "false", selected: [], options: [] } };
export const MdTrue: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", search: "true", selected: [], options: [] } };
export const SmFalse: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "sm", search: "false", selected: [], options: [] } };
export const SmTrue: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "sm", search: "true", selected: [], options: [] } };
