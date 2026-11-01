import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RangeSlider } from "./index";

// WAI-ARIA APG multi-thumb slider: same keys per thumb; a thumb stops at its neighbour.
describe("RangeSlider keyboard (APG multi-thumb slider pattern)", () => {
  const mount = () => render(h(RangeSlider, { "aria-label": "Price", defaultValue: [20, 70] }));

  it("Tab visits the minimum thumb, then the maximum thumb", async () => {
    const user = userEvent.setup();
    mount();
    await user.tab();
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveFocus();
  });

  it.each([
    ["{ArrowRight}", "21", "70"],
    ["{ArrowLeft}", "19", "70"],
    ["{PageUp}", "30", "70"],
    ["{PageDown}", "10", "70"],
    ["{Home}", "0", "70"],
    ["{End}", "70", "70"],
  ])("%s on the minimum thumb gives %s to %s", async (key, low, high) => {
    const user = userEvent.setup();
    mount();
    await user.tab();
    await user.keyboard(key);
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", low);
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", high);
  });

  it("Home on the maximum thumb stops at the minimum thumb", async () => {
    const user = userEvent.setup();
    mount();
    await user.tab();
    await user.tab();
    await user.keyboard("{Home}");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "20");
  });

  it("End on the maximum thumb reaches the top of the range", async () => {
    const user = userEvent.setup();
    mount();
    await user.tab();
    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("RangeSlider controlled by modelValue", () => {
  it("reports the new pair and leaves the shown value to the parent", async () => {
    const user = userEvent.setup();
    const changes: Array<readonly [number, number]> = [];
    render(
      h(RangeSlider, {
        "aria-label": "Price",
        modelValue: [20, 70],
        "onUpdate:modelValue": (pair: readonly [number, number]) => changes.push(pair),
      }),
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(changes).toEqual([[21, 70]]);
    expect(screen.getAllByRole("slider")[0]).toHaveAttribute("aria-valuenow", "20");
  });
});
