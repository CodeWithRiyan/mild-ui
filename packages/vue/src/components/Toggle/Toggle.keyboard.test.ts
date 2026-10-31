import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Toggle } from "./index";

// WAI-ARIA APG button (toggle): Space and Enter press it.
describe("Toggle keyboard (APG toggle button pattern)", () => {
  it("Tab moves focus to the toggle", async () => {
    const user = userEvent.setup();
    render(h(Toggle, { "aria-label": "Bold" }, () => "B"));
    await user.tab();
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
  });

  it("Space toggles aria-pressed", async () => {
    const user = userEvent.setup();
    render(h(Toggle, { "aria-label": "Bold" }, () => "B"));
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("Enter toggles aria-pressed", async () => {
    const user = userEvent.setup();
    render(h(Toggle, { "aria-label": "Bold" }, () => "B"));
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });
});
