import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Switch } from "./index";

// WAI-ARIA APG switch: Space toggles; Enter may also toggle.
describe("Switch keyboard (APG switch pattern)", () => {
  it("Tab moves focus to the switch", async () => {
    const user = userEvent.setup();
    render(h(Switch, { label: "Wi-Fi" }));
    await user.tab();
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toHaveFocus();
  });

  it("Space turns the switch on and off", async () => {
    const user = userEvent.setup();
    render(h(Switch, { label: "Wi-Fi" }));
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("switch")).toBeChecked();
    await user.keyboard(" ");
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("Enter turns the switch on and off", async () => {
    const user = userEvent.setup();
    render(h(Switch, { label: "Wi-Fi" }));
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("switch")).toBeChecked();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("Space does not change a disabled switch", async () => {
    const user = userEvent.setup();
    render(h(Switch, { label: "Off", disabled: true }));
    screen.getByRole("switch").focus();
    await user.keyboard(" ");
    expect(screen.getByRole("switch")).not.toBeChecked();
  });
});
