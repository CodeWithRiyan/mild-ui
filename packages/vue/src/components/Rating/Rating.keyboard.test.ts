import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Rating } from "./index";

// WAI-ARIA APG radio group: one tab stop; Right/Down and Left/Up move and select; Space selects.
describe("Rating keyboard (APG radio group pattern)", () => {
  it("Tab enters the group on the first star when nothing is rated", async () => {
    const user = userEvent.setup();
    render(h(Rating, { "aria-label": "Rating" }));
    await user.tab();
    expect(screen.getByRole("radio", { name: "1 star" })).toHaveFocus();
  });

  it("Tab enters the group on the rated star and leaves it in one press", async () => {
    const user = userEvent.setup();
    render(() => [
      h(Rating, { "aria-label": "Rating", defaultValue: 3 }),
      h("button", { type: "button" }, "After"),
    ]);
    await user.tab();
    expect(screen.getByRole("radio", { name: "3 stars" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it.each([
    ["{ArrowRight}", "4 stars"],
    ["{ArrowDown}", "4 stars"],
    ["{ArrowLeft}", "2 stars"],
    ["{ArrowUp}", "2 stars"],
  ])("%s moves from 3 stars to %s and rates it", async (key, expected) => {
    const user = userEvent.setup();
    render(h(Rating, { "aria-label": "Rating", defaultValue: 3 }));
    await user.tab();
    await user.keyboard(key);
    expect(screen.getByRole("radio", { name: expected })).toHaveFocus();
    expect(screen.getByRole("radio", { name: expected })).toBeChecked();
  });

  it("Space rates the focused star", async () => {
    const user = userEvent.setup();
    render(h(Rating, { "aria-label": "Rating" }));
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "1 star" })).toBeChecked();
  });

  it("is skipped by Tab when read-only or disabled", async () => {
    const user = userEvent.setup();
    render(() => [
      h(Rating, { "aria-label": "Read only", readOnly: true, defaultValue: 2 }),
      h(Rating, { "aria-label": "Disabled", disabled: true, defaultValue: 2 }),
      h("button", { type: "button" }, "After"),
    ]);
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });
});
