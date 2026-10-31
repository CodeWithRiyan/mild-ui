import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./index";

describe("Accordion compound aliases", () => {
  it("points each alias at its flat export", () => {
    expect(Accordion.Item).toBe(AccordionItem);
    expect(Accordion.Trigger).toBe(AccordionTrigger);
    expect(Accordion.Content).toBe(AccordionContent);
  });

  it("renders an accordion through the dotted names", async () => {
    render(
      asComponent(() =>
        h(Accordion, { defaultValue: "a" }, () =>
          h(Accordion.Item, { value: "a" }, () => [
            h(Accordion.Trigger, null, () => "Alpha"),
            h(Accordion.Content, null, () => "Alpha body"),
          ]),
        ),
      ),
    );
    await nextTick();
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-expanded", "true");
  });

  it("throws a clear error when a part is used outside Accordion", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(Accordion.Item, { value: "x" }))).toThrow("must be rendered inside");
    warn.mockRestore();
  });
});
