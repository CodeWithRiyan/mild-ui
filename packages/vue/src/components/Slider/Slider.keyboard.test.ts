import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Slider } from "./index";

// WAI-ARIA APG slider: Right/Up +1, Left/Down -1, PageUp/PageDown +/- large step, Home, End.
describe("Slider keyboard (APG slider pattern)", () => {
  async function focusSlider(defaultValue = 50): Promise<ReturnType<typeof userEvent.setup>> {
    const user = userEvent.setup();
    render(h(Slider, { "aria-label": "Volume", defaultValue }));
    await user.tab();
    expect(screen.getByRole("slider")).toHaveFocus();
    return user;
  }

  it.each([
    ["{ArrowRight}", "51"],
    ["{ArrowUp}", "51"],
    ["{ArrowLeft}", "49"],
    ["{ArrowDown}", "49"],
    ["{PageUp}", "60"],
    ["{PageDown}", "40"],
    ["{Home}", "0"],
    ["{End}", "100"],
  ])("%s moves 50 to %s", async (key, expected) => {
    const user = await focusSlider();
    await user.keyboard(key);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", expected);
  });

  it("stops at the ends of the range", async () => {
    const user = await focusSlider(100);
    await user.keyboard("{ArrowRight}{PageUp}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
  });

  it("Tab skips a disabled slider", async () => {
    const user = userEvent.setup();
    render(h(Slider, { "aria-label": "Volume", disabled: true }));
    await user.tab();
    expect(screen.getByRole("slider")).not.toHaveFocus();
  });

  it("reverses the horizontal arrows in a right-to-left slider", async () => {
    const user = userEvent.setup();
    render(h(Slider, { "aria-label": "Volume", defaultValue: 50, dir: "rtl" }));
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "51");
  });
});
