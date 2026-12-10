import { h, inject, nextTick, provide, ref, defineComponent } from "vue";
import { render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, it } from "vitest";
import { portalCases } from "@mild-ui/test-cases/portal";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";
import { asComponent } from "../../test-utils/render";
import { Portal } from "./index";

runComponentCases(portalCases, rendererFor(portalCases));

afterEach(() => {
  document.querySelectorAll("[data-target]").forEach((node) => node.remove());
});

describe("Portal", () => {
  it("teleports its content into document.body once mounted", async () => {
    const { container } = render(
      asComponent(() => h("section", [h(Portal, () => h("p", "Moved"))])),
    );
    await nextTick();
    const moved = screen.getByText("Moved");
    expect(moved.parentElement).toBe(document.body);
    expect(container.contains(moved)).toBe(false);
  });

  it("keeps the content in the Vue tree: provide/inject crosses the teleport", async () => {
    const Child = defineComponent({
      setup: () => {
        const theme = inject<string>("theme", "none");
        return () => h("p", theme);
      },
    });
    render(
      defineComponent({
        setup: () => {
          provide("theme", "dark");
          return () => h(Portal, () => h(Child));
        },
      }),
    );
    await nextTick();
    expect(screen.getByText("dark").parentElement).toBe(document.body);
  });

  it("teleports to a selector or an element", async () => {
    const target = document.createElement("div");
    target.id = "portal-target";
    target.setAttribute("data-target", "");
    document.body.append(target);
    render(
      asComponent(() => [
        h(Portal, { to: "#portal-target" }, () => h("p", "By selector")),
        h(Portal, { to: target }, () => h("p", "By element")),
      ]),
    );
    await nextTick();
    expect(target).toContainElement(screen.getByText("By selector"));
    expect(target).toContainElement(screen.getByText("By element"));
  });

  it("disabled renders the content in place, and toggling moves it", async () => {
    const disabled = ref(true);
    const { container } = render(
      asComponent(() => [h(Portal, { disabled: disabled.value }, () => h("p", "Here"))]),
    );
    await nextTick();
    expect(container).toContainElement(screen.getByText("Here"));

    disabled.value = false;
    await nextTick();
    await nextTick();
    expect(container).not.toContainElement(screen.getByText("Here"));
    expect(screen.getByText("Here").parentElement).toBe(document.body);
  });

  it("renders nothing, and does not fail, without content", async () => {
    const { container } = render(asComponent(() => [h(Portal), h(Portal, { disabled: true })]));
    await nextTick();
    expect(container.textContent).toBe("");
  });

  it("removes its content when it unmounts", async () => {
    const { unmount } = render(asComponent(() => [h(Portal, () => h("p", "Temporary"))]));
    await nextTick();
    expect(screen.getByText("Temporary")).toBeInTheDocument();
    unmount();
    expect(screen.queryByText("Temporary")).toBeNull();
  });
});
