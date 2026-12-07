import { badge } from "../fixtures/contracts/src";
import { describe, expect, it } from "vitest";

import { analyzeComponent, renderingAxesOf, variantAxes, verifyComponent, type Cella } from "../../src/core";
import { badgeLettura, badgeRoot, REGISTRIES, SCALE, tokenTypeOf } from "../fixtures/components";

/**
 * Bug 46: un asse di rendering si dichiara solo nel registro del pacchetto dei
 * contratti, senza toccare `packages/scripts/src`. Il registro qui è quello
 * vero più una voce di prova sul Badge (`glow`), passata in ingresso: verify e
 * group-variants la trattano come gli assi di oggi.
 */
const renderingAxes = {
  ...REGISTRIES.renderingAxes,
  badge: [{ name: "glow", values: ["off", "on"], base: "off", prefix: "data-[glow={value}]:" }],
};

const input = { tokenTypeOf, scale: SCALE, ...REGISTRIES, renderingAxes };

/** Il Badge con le sei celle `glow=off` e una cella `glow=on` di colore diverso. */
function badgeWithGlow() {
  const lettura = badgeLettura();
  const cells: Cella[] = lettura.cells.map((cell) => ({ ...cell, variant: { ...cell.variant, glow: "off" } }));
  const on = badgeRoot("default", "md");
  cells.push({ variant: { variant: "default", size: "md", glow: "on" }, root: { ...on, tokens: { ...on.tokens, fill: "accent" } } });
  return { ...lettura, cells };
}

describe("asse di rendering dichiarato solo nel registro in ingresso (bug 46)", () => {
  it("renderingAxesOf legge la voce del registro", () => {
    expect(renderingAxesOf(renderingAxes, "badge").map((axis) => axis.name)).toEqual(["glow"]);
  });

  it("verify: l'asse non è estraneo e la cella non base dà classi prefissate sulla cella di partenza", () => {
    const blocks = verifyComponent(badgeWithGlow(), input).filter((finding) => finding.level === "blocco");
    expect(blocks).toEqual([]);
    const { model } = analyzeComponent(badgeWithGlow(), input);
    const base = model!.baseCells.find((cell) => cell.axes.variant === "default" && cell.axes.size === "md")!;
    expect([...(model!.parts[0]!.classes.get(base.index) ?? [])]).toContain("data-[glow=on]:bg-accent");
  });

  it("group_variants: l'asse entra nella matrice dopo gli assi del contratto", () => {
    expect(variantAxes(badge, renderingAxes).map((axis) => [axis.name, axis.base])).toEqual([
      ["variant", "default"],
      ["size", "md"],
      ["glow", "off"],
    ]);
  });
});
