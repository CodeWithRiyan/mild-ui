import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import { fireEvent as dtl } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { contextMenuCases } from "@mild-ui/test-cases/context-menu";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { asComponent } from "../../test-utils/render";
import { seriousAxeViolations } from "../../test-utils/axe";
import { MenuItem, MenuSub } from "../Menu";
import { ContextMenu } from "./index";

const settle = async () => {
  await nextTick();
  await nextTick();
};
const regionNode = (extra: Record<string, unknown> = {}) =>
  h("div", { "data-testid": "region", ...extra }, "Canvas");

runComponentCases(contextMenuCases, (c) =>
  h(ContextMenu, caseProps(c), {
    trigger: () => regionNode(),
    default: () => [h(MenuItem, null, () => "Cut"), h(MenuItem, null, () => "Paste")],
  }),
);

async function mount(props: Record<string, unknown> = {}) {
  const onSelect = vi.fn();
  render(
    asComponent(() =>
      h(
        ContextMenu,
        { label: "Canvas actions", ...props },
        {
          trigger: () => regionNode(),
          default: () => [
            h(MenuItem, { onSelect }, () => "Cut"),
            h(MenuItem, { disabled: true }, () => "Copy"),
            h(MenuItem, { onSelect }, () => "Paste"),
            h(MenuSub, { label: "Arrange" }, () => h(MenuItem, { onSelect }, () => "Front")),
          ],
        },
      ),
    ),
  );
  await nextTick();
  return onSelect;
}

const region = () => screen.getByTestId("region");

describe("ContextMenu", () => {
  it("opens at the pointer on right-click and focuses the first item", async () => {
    await mount();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    dtl.contextMenu(region(), { clientX: 120, clientY: 80 });
    await settle();
    expect(screen.getByRole("menu", { name: "Canvas actions" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Cut" })).toHaveFocus();
    const anchor = document.querySelector<HTMLElement>(".mild-context-menu__anchor");
    expect(anchor?.style.left).toBe("120px");
    expect(anchor?.style.top).toBe("80px");
  });

  it("prevents the browser's own menu", async () => {
    await mount();
    expect(dtl.contextMenu(region())).toBe(false);
  });

  it.each([
    ["Shift+F10", "{Shift>}{F10}{/Shift}"],
    ["the Menu key", "{ContextMenu}"],
  ])("opens with %s from the keyboard", async (_name, keys) => {
    const user = userEvent.setup();
    await mount();
    await user.tab();
    expect(region()).toHaveFocus();
    await user.keyboard(keys);
    await settle();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("ignores other keys", async () => {
    const user = userEvent.setup();
    await mount();
    await user.tab();
    await user.keyboard("{F10}a");
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("choosing an item emits select, closes the menu and returns focus to the region", async () => {
    const user = userEvent.setup();
    const onSelect = await mount();
    dtl.contextMenu(region());
    await settle();
    await user.click(screen.getByRole("menuitem", { name: "Paste" }));
    await settle();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(region()).toHaveFocus();
  });

  it("Escape closes it; a submenu closes first", async () => {
    const user = userEvent.setup();
    await mount();
    dtl.contextMenu(region());
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Front" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("menuitem", { name: "Arrange" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(region()).toHaveFocus();
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    await mount();
    dtl.contextMenu(region());
    await settle();
    await user.click(document.body);
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("a second right-click moves the menu to the new point", async () => {
    await mount();
    dtl.contextMenu(region(), { clientX: 10, clientY: 10 });
    await settle();
    dtl.contextMenu(region(), { clientX: 50, clientY: 60 });
    await settle();
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(document.querySelector<HTMLElement>(".mild-context-menu__anchor")?.style.left).toBe(
      "50px",
    );
  });

  it("does nothing when disabled, so the browser's menu shows", async () => {
    await mount({ disabled: true });
    expect(dtl.contextMenu(region())).toBe(true);
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("works controlled", async () => {
    const onUpdate = vi.fn();
    await mount({ open: false, "onUpdate:open": onUpdate });
    dtl.contextMenu(region());
    await settle();
    expect(onUpdate).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("keeps a tabindex the region already has", () => {
    render(
      asComponent(() =>
        h(ContextMenu, null, {
          trigger: () => regionNode({ tabindex: -1 }),
          default: () => h(MenuItem, null, () => "Cut"),
        }),
      ),
    );
    expect(region()).toHaveAttribute("tabindex", "-1");
  });

  it("has no serious axe violation while open", async () => {
    await mount();
    dtl.contextMenu(region());
    await settle();
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});
