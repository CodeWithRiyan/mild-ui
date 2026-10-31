import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./index";

function renderAccordion(props: Record<string, unknown> = {}) {
  const panel = (value: string, title: string, body: string) =>
    h(AccordionItem, { value }, () => [
      h(AccordionTrigger, () => title),
      h(AccordionContent, () => body),
    ]);
  return render(
    asComponent(() =>
      h(Accordion, props, () => [
        panel("shipping", "Shipping", "Ships in 2 days"),
        panel("returns", "Returns", "30 days"),
        panel("billing", "Billing", "Invoices"),
      ]),
    ),
  );
}
const header = (name: string) => screen.getByRole("button", { name });
const expanded = () =>
  ["Shipping", "Returns", "Billing"].map((name) => header(name).getAttribute("aria-expanded"));

describe("Accordion keyboard (APG accordion pattern)", () => {
  it("Tab moves focus to the first header", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    expect(header("Shipping")).toHaveFocus();
  });

  it("Enter expands and collapses the focused panel", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(expanded()).toEqual(["true", "false", "false"]);
    await user.keyboard("{Enter}");
    expect(expanded()).toEqual(["false", "false", "false"]);
  });

  it("Space expands and collapses the focused panel", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    await user.keyboard(" ");
    expect(expanded()).toEqual(["true", "false", "false"]);
    await user.keyboard(" ");
    expect(expanded()).toEqual(["false", "false", "false"]);
  });

  it("single: opening another panel closes the open one", async () => {
    const user = userEvent.setup();
    renderAccordion({ type: "single", defaultValue: "shipping" });
    await user.tab();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(expanded()).toEqual(["false", "true", "false"]);
  });

  it("multiple: panels stay open independently", async () => {
    const user = userEvent.setup();
    renderAccordion({ type: "multiple" });
    await user.tab();
    await user.keyboard("{Enter}{ArrowDown} ");
    expect(expanded()).toEqual(["true", "true", "false"]);
  });

  it("ArrowDown and ArrowUp move between headers, wrapping", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(header("Returns")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(header("Billing")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(header("Shipping")).toHaveFocus();
  });

  it("Home and End jump to the first and last header", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    await user.keyboard("{End}");
    expect(header("Billing")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(header("Shipping")).toHaveFocus();
  });
});
