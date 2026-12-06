import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { StatusPill } from "./StatusPill";

afterEach(() => {
  cleanup();
});

const STATUSES = ["backlog", "ready", "in-progress", "review", "done", "blocked", "dropped"] as const;

describe("StatusPill", () => {
  it("ogni stato ha un'icona decorativa diversa accanto all'etichetta (mai solo colore)", () => {
    const icons = new Set<string>();
    for (const status of STATUSES) {
      const { container } = render(<StatusPill status={status} label={status} />);
      const icon = container.querySelector('[data-slot="icon"]');
      expect(icon?.tagName.toLowerCase(), status).toBe("svg");
      expect(icon?.getAttribute("aria-hidden"), status).toBe("true");
      icons.add(icon?.getAttribute("class")?.match(/lucide-[a-z-]+/g)?.join(" ") ?? "");
      cleanup();
    }
    expect(icons.size).toBe(STATUSES.length);
  });

  it("l'etichetta è testo (span), non un <label>", () => {
    render(<StatusPill status="ready" label="pronto" />);
    expect(screen.getByText("pronto").tagName.toLowerCase()).toBe("span");
  });

  it("la radice resta larga quanto il contenuto (inline-flex, non flex)", () => {
    const { container } = render(<StatusPill label="x" />);
    const root = container.querySelector('[data-slot="status-pill"]');
    expect(root?.className.split(" ")).toContain("inline-flex");
    expect(root?.className.split(" ")).not.toContain("flex");
  });

  it("dropped è barrato, gli altri no", () => {
    render(
      <>
        <StatusPill status="dropped" label="abbandonato" />
        <StatusPill status="done" label="fatto" />
      </>,
    );
    expect(screen.getByText("abbandonato").className).toContain("line-through");
    expect(screen.getByText("fatto").className).not.toContain("line-through");
  });

  it("non va a capo né si restringe dentro una riga stretta", () => {
    const { container } = render(<StatusPill status="in-progress" label="in corso" />);
    expect(container.querySelector('[data-slot="status-pill"]')?.className).toContain("shrink-0");
    expect(screen.getByText("in corso").className).toContain("whitespace-nowrap");
  });

  it("nessuna violazione axe", async () => {
    const { container } = render(
      <main>
        {STATUSES.map((status) => (
          <StatusPill key={status} status={status} label={status} />
        ))}
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
