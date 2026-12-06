import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { Button } from "./Button";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("con href è un link che porta all'indirizzo", () => {
    render(<Button label="Apri la scheda ticket" href="/ticket/3.4" />);
    const link = screen.getByRole("link", { name: "Apri la scheda ticket" });
    expect(link.getAttribute("href")).toBe("/ticket/3.4");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("senza href è un pulsante type=button", () => {
    render(<Button label="Ricarica" />);
    const button = screen.getByRole("button", { name: "Ricarica" });
    expect(button.getAttribute("type")).toBe("button");
  });

  it("l'icona è decorativa e l'etichetta è sottolineata", () => {
    const { container } = render(<Button label="Vai" />);
    expect(container.querySelector('[data-slot="icon"]')?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Vai").className).toContain("underline");
    expect(container.querySelector("label")).toBeNull();
  });

  it("nessuna violazione axe, link e pulsante", async () => {
    const { container } = render(
      <main>
        <Button label="Apri la scheda ticket" href="/ticket/3.4" />
        <Button label="Ricarica" />
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
