// @generated pds 1 sha256:484928025df20de4b57c38426e72d52ed915efc3a0342e87e3cdb83761a487c4 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { MultiselectTrigger } from "./MultiselectTrigger";

const meta = { title: "Domains/MultiselectTrigger", component: MultiselectTrigger } satisfies Meta<typeof MultiselectTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Md: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", selected: [] } };
export const MdHover: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", selected: [], className: "bg-accent" } };
export const MdFocus: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", selected: [], className: "border-ring" } };
export const MdDisabled: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", selected: [], "aria-disabled": true } };
export const MdError: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "md", selected: [], "aria-invalid": true } };
export const Sm: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { size: "sm", selected: [] } };
