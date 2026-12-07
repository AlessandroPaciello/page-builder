// @generated pds 1 sha256:05d6fd0e9218f9820ff95f5b9b6b55c29695d86cc0c25bb07ddaa7bcfb3d7a40 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { Input } from "./Input";

const meta = { title: "Domains/Input", component: Input } satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { placeholder: "placeholder", "aria-label": "Input" } };
export const Hover: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { placeholder: "placeholder", "aria-label": "Input", className: "bg-accent" } };
export const Focus: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { placeholder: "placeholder", "aria-label": "Input", className: "border-ring" } };
export const Disabled: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { placeholder: "placeholder", "aria-label": "Input", disabled: true } };
export const Error: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { placeholder: "placeholder", "aria-label": "Input", "aria-invalid": true } };
