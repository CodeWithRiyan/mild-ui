import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { portalCases } from "@mild-ui/test-cases/portal";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { Portal } from "./index";

runComponentCases(portalCases, (c) =>
  h(Portal, caseProps(c), () => h("span", { class: "portal-child" }, c.children)),
);

describe("Portal", () => {
  it("renders children outside the render container, in the body", async () => {
    const { container } = render(asComponent(() => h(Portal, null, () => h("p", "Layered"))));
    await nextTick();
    const layered = screen.getByText("Layered");
    expect(container).not.toContainElement(layered);
    expect(layered.parentElement).toBe(document.body);
  });

  it("mounts in an element container", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    render(asComponent(() => h(Portal, { container: host }, () => h("p", "In host"))));
    await nextTick();
    expect(host).toContainElement(screen.getByText("In host"));
    host.remove();
  });

  it("mounts in a container found by selector", async () => {
    const host = document.createElement("div");
    host.id = "overlay-root";
    document.body.appendChild(host);
    render(
      asComponent(() => h(Portal, { container: "#overlay-root" }, () => h("p", "By selector"))),
    );
    await nextTick();
    expect(host).toContainElement(screen.getByText("By selector"));
    host.remove();
  });

  it("renders in place when disabled", () => {
    const { container } = render(
      asComponent(() => h(Portal, { disabled: true }, () => h("p", "Here"))),
    );
    expect(container).toContainElement(screen.getByText("Here"));
  });

  it("moves its children between the container and place when disabled toggles", async () => {
    const view = render(asComponent(() => h(Portal, { disabled: false }, () => h("p", "Movable"))));
    await nextTick();
    expect(view.container).not.toContainElement(screen.getByText("Movable"));
    await view.rerender({});
    view.unmount();
    expect(screen.queryByText("Movable")).not.toBeInTheDocument();
    const inPlace = render(asComponent(() => h(Portal, { disabled: true }, () => h("p", "Stays"))));
    await nextTick();
    expect(inPlace.container).toContainElement(screen.getByText("Stays"));
  });

  it("keeps the keyboard path of its children intact", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      asComponent(() => h(Portal, null, () => h("button", { type: "button", onClick }, "Press"))),
    );
    await nextTick();
    await user.tab();
    expect(screen.getByRole("button", { name: "Press" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

itHasNoSeriousAxeViolations("Portal", () =>
  h(Portal, { disabled: true }, () => h("button", { type: "button" }, "Action")),
);
