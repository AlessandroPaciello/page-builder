import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { TicketCard } from "./TicketCard";

afterEach(() => {
  cleanup();
});

const base = { ticketId: "3.4", issue: "#42", heading: "Pannello proprietà del blocco", status: "in-progress", statusLabel: "in corso", tags: ["rischio alto", "HITL"] } as const;

describe("TicketCard", () => {
  it("il titolo è un h3 e i field arrivano ai figli", () => {
    render(<TicketCard {...base} tags={[...base.tags]} />);
    expect(screen.getByRole("heading", { level: 3, name: "Pannello proprietà del blocco" })).toBeTruthy();
    expect(screen.getByText("#42")).toBeTruthy();
    expect(screen.getByText("in corso").closest('[data-slot="status-pill"]')?.className).toContain("bg-status-in-progress");
  });

  it("un Badge per tag, quanti sono i tag", () => {
    const { container, rerender } = render(<TicketCard {...base} tags={["a", "b", "c"]} />);
    expect(container.querySelectorAll('[data-slot="meta"] [data-slot="badge"]')).toHaveLength(3);
    rerender(<TicketCard {...base} tags={[]} />);
    expect(container.querySelectorAll('[data-slot="meta"] [data-slot="badge"]')).toHaveLength(0);
  });

  it("la nota c'è solo se passata", () => {
    const { container, rerender } = render(<TicketCard {...base} tags={[]} />);
    expect(container.querySelector('[data-slot="note"]')).toBeNull();
    rerender(<TicketCard {...base} tags={[]} note="⏳ aspetta 3.2" />);
    expect(screen.getByText("⏳ aspetta 3.2")).toBeTruthy();
  });

  it("la riga meta va a capo se la card è stretta", () => {
    const { container } = render(<TicketCard {...base} tags={[...base.tags]} />);
    expect(container.querySelector('[data-slot="meta"]')?.className).toContain("flex-wrap");
  });

  it("nessuna violazione axe", async () => {
    const { container } = render(
      <main>
        <TicketCard {...base} tags={[...base.tags]} note="⏳ aspetta 3.2" />
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
