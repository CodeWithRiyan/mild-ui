import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Menu, MenuItem, MenuSub } from "./index";

const settle = async () => {
  await nextTick();
  await nextTick();
};

async function setup(onSelect = vi.fn()) {
  const user = userEvent.setup();
  render(
    asComponent(() => [
      h(Menu, null, {
        trigger: () => h("button", { type: "button" }, "Actions"),
        default: () => [
          h(MenuItem, { onSelect }, () => "Cut"),
          h(MenuItem, { disabled: true }, () => "Copy"),
          h(MenuItem, { onSelect }, () => "Paste"),
          h(MenuSub, { label: "More" }, () => [
            h(MenuItem, { onSelect }, () => "Export"),
            h(MenuItem, { onSelect }, () => "Share"),
          ]),
          h(MenuItem, { onSelect }, () => "Print"),
        ],
      }),
      h("button", { type: "button" }, "After"),
    ]),
  );
  await nextTick();
  return { user, onSelect };
}

const item = (name: string) => screen.getByRole("menuitem", { name });
const trigger = () => screen.getByRole("button", { name: "Actions" });

// WAI-ARIA APG menu button + menu.
describe("Menu keyboard (APG menu button and menu)", () => {
  it.each(["{Enter}", " ", "{ArrowDown}"])(
    "%s on the trigger opens on the first item",
    async (key) => {
      const { user } = await setup();
      await user.tab();
      await user.keyboard(key);
      await settle();
      expect(item("Cut")).toHaveFocus();
    },
  );

  it("ArrowUp on the trigger opens on the last item", async () => {
    const { user } = await setup();
    await user.tab();
    await user.keyboard("{ArrowUp}");
    await settle();
    expect(item("Print")).toHaveFocus();
  });

  it("ArrowDown and ArrowUp move between enabled items and wrap", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}");
    expect(item("Paste")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(item("Print")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Cut")).toHaveFocus();
  });

  it("Home and End jump to the first and last items", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{End}");
    expect(item("Print")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("Cut")).toHaveFocus();
  });

  it("typing jumps to the item starting with the characters", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("pr");
    expect(item("Print")).toHaveFocus();
  });

  it.each(["{Enter}", " "])("%s activates the focused item and closes the menu", async (key) => {
    const { user, onSelect } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}");
    await user.keyboard(key);
    await settle();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("Escape closes the menu and returns focus to the trigger", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("Tab closes the menu", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.tab();
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("ArrowRight opens a submenu on its first item; ArrowLeft returns to the parent", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(item("Export")).toHaveFocus();
    expect(item("More")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowDown}");
    expect(item("Share")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("More")).toHaveFocus();
    expect(item("More")).toHaveAttribute("aria-expanded", "false");
  });

  it("Escape in a submenu closes only the submenu", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}{Escape}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(item("More")).toHaveFocus();
  });

  it("Enter on a submenu trigger opens it instead of closing the menu", async () => {
    const { user } = await setup();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(item("Export")).toHaveFocus();
  });
});
