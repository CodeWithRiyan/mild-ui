import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./Collapsible";

function renderCollapsible() {
  return render(
    <Collapsible>
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent>More</CollapsibleContent>
    </Collapsible>,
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
