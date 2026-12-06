import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { LinkedCard } from "./LinkedCard";

afterEach(() => {
  cleanup();
});

const linked = {
  caption: "COLLEGATA A",
  position: "Epic 3 · Editor › Story 3.4",
  status: "in-progress",
  statusLabel: "in corso",
  blockedLabel: "bloccato",
  actionLabel: "Apri la scheda ticket",
  actionHref: "/ticket/3.4",
} as const;

describe("LinkedCard", () => {
  it("collegata: posizione, stato e link alla scheda; niente messaggio", () => {
    const { container } = render(<LinkedCard {...linked} />);
    expect(screen.getByText("Epic 3 · Editor › Story 3.4")).toBeTruthy();
    expect(screen.getByText("in corso")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Apri la scheda ticket" }).getAttribute("href")).toBe("/ticket/3.4");
    expect(container.querySelector('[data-slot="message"]')).toBeNull();
  });

  it("«bloccato» compare solo con blocked", () => {
    const { rerender } = render(<LinkedCard {...linked} />);
    expect(screen.queryByText("bloccato")).toBeNull();
    rerender(<LinkedCard {...linked} blocked />);
    expect(screen.getByText("bloccato")).toBeTruthy();
  });

  it("senza ticket: messaggio prima dell'azione, niente posizione né pillole", () => {
    const { container } = render(
      <LinkedCard linked="false" caption="COLLEGATA A" message="Nessun ticket collegato a questa issue." actionLabel="Vai a Manutenzione GitHub" actionHref="/github" />,
    );
    expect(container.querySelector('[data-slot="position"]')).toBeNull();
    expect(container.querySelector('[data-slot="status-pill"]')).toBeNull();
    const slots = [...container.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"));
    expect(slots.indexOf("message")).toBeLessThan(slots.indexOf("button"));
  });

  it("nessuna violazione axe, nelle due varianti", async () => {
    const { container } = render(
      <main>
        <LinkedCard {...linked} blocked />
        <LinkedCard linked="false" caption="COLLEGATA A" message="Nessun ticket collegato." actionLabel="Vai" actionHref="/github" />
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
