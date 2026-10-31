import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RangeSlider } from "./RangeSlider";

// WAI-ARIA APG multi-thumb slider: same keys per thumb; a thumb stops at its neighbour.
describe("RangeSlider keyboard (APG multi-thumb slider pattern)", () => {
  it("Tab visits the minimum thumb, then the maximum thumb", async () => {
    const user = userEvent.setup();
    render(<RangeSlider aria-label="Price" defaultValue={[20, 70]} />);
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
    render(<RangeSlider aria-label="Price" defaultValue={[20, 70]} />);
    await user.tab();
    await user.keyboard(key);
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", low);
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", high);
  });

  it("Home on the maximum thumb stops at the minimum thumb", async () => {
    const user = userEvent.setup();
    render(<RangeSlider aria-label="Price" defaultValue={[20, 70]} />);
    await user.tab();
    await user.tab();
    await user.keyboard("{Home}");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "20");
  });

  it("End on the maximum thumb reaches the top of the range", async () => {
    const user = userEvent.setup();
    render(<RangeSlider aria-label="Price" defaultValue={[20, 70]} />);
    await user.tab();
    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "100");
  });
});
