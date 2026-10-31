import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./Accordion";

describe("Accordion compound aliases", () => {
  it("points each alias at its flat export", () => {
    expect(Accordion.Item).toBe(AccordionItem);
    expect(Accordion.Trigger).toBe(AccordionTrigger);
    expect(Accordion.Content).toBe(AccordionContent);
  });

  it("renders an accordion through the dotted names", () => {
    render(
      <Accordion defaultValue="a">
        <Accordion.Item value="a">
          <Accordion.Trigger>Alpha</Accordion.Trigger>
          <Accordion.Content>Alpha body</Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    );
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-expanded", "true");
  });

  it("throws a clear error when a part is used outside Accordion", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Accordion.Item value="x" />)).toThrow(/must be rendered inside/);
    error.mockRestore();
  });

  it("keeps the root's display name", () => {
    expect(Accordion.displayName).toBe("Accordion");
  });
});
