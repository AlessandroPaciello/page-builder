import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { Badge } from "./Badge";

afterEach(() => {
  cleanup();
});

describe("Badge", () => {
  it("l'etichetta è testo (span), non un <label>", () => {
    render(<Badge label="#42" />);
    expect(screen.getByText("#42").tagName.toLowerCase()).toBe("span");
  });

  it("la radice resta larga quanto il contenuto (inline-flex)", () => {
    const { container } = render(<Badge label="HITL" />);
    const classes = container.querySelector('[data-slot="badge"]')?.className.split(" ") ?? [];
    expect(classes).toContain("inline-flex");
    expect(classes).not.toContain("flex");
  });

  it("non va a capo né si restringe dentro una riga stretta", () => {
    const { container } = render(<Badge label="rischio alto" />);
    expect(container.querySelector('[data-slot="badge"]')?.className).toContain("shrink-0");
    expect(screen.getByText("rischio alto").className).toContain("whitespace-nowrap");
  });

  it("nessuna violazione axe", async () => {
    const { container } = render(
      <main>
        <Badge label="rischio alto" />
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
