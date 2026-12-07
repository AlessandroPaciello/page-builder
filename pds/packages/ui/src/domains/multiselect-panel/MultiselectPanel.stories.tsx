// @generated pds 1 sha256:c2885e3a1351780eb453ec573b5ca4905ac2c5aacddc05f40e675d7405935882 — non modificare a mano
import type { Meta, StoryObj } from "@storybook/react";

import { MultiselectPanel } from "./MultiselectPanel";

const meta = { title: "Domains/MultiselectPanel", component: MultiselectPanel } satisfies Meta<typeof MultiselectPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const False: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { search: "false", options: [] } };
export const True: Story = { decorators: [(Story) => <div style={{ width: 288 }}><Story /></div>], args: { search: "true", options: [] } };
