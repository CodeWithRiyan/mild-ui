import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./index";

function renderCollapsible() {
  return render(
    asComponent(() =>
      h(Collapsible, null, () => [
        h(CollapsibleTrigger, () => "Details"),
        h(CollapsibleContent, () => "More"),
      ]),
    ),
  );
}

// WAI-ARIA APG disclosure: Enter and Space toggle the content.
describe("Collapsible keyboard (APG disclosure pattern)", () => {
  it("Tab moves focus to the trigger", async () => {
    const user = userEvent.setup();
    renderCollapsible();
    await user.tab();
    expect(screen.getByRole("button", { name: "Details" })).toHaveFocus();
  });

  it("Enter expands and collapses", async () => {
    const user = userEvent.setup();
    renderCollapsible();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  });

  it("Space expands and collapses", async () => {
    const user = userEvent.setup();
    renderCollapsible();
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  });
});
