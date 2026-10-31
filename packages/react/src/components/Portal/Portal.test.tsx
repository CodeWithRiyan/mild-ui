import * as React from "react";
import { renderToString } from "react-dom/server";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Portal } from "./Portal";

describe("Portal", () => {
  it("renders children outside the render container, in the body", () => {
    const { container } = render(
      <Portal>
        <p>Layered</p>
      </Portal>,
    );
    const layered = screen.getByText("Layered");
    expect(container).not.toContainElement(layered);
    expect(layered.parentElement).toBe(document.body);
  });

  it("mounts in an element container", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    render(
      <Portal container={host}>
        <p>In host</p>
      </Portal>,
    );
    expect(host).toContainElement(screen.getByText("In host"));
    host.remove();
  });

  it("mounts in a container found by selector", () => {
    const host = document.createElement("div");
    host.id = "overlay-root";
    document.body.appendChild(host);
    render(
      <Portal container="#overlay-root">
        <p>By selector</p>
      </Portal>,
    );
    expect(host).toContainElement(screen.getByText("By selector"));
    host.remove();
  });

  it("renders in place when disabled", () => {
    const { container } = render(
      <Portal disabled>
        <p>Here</p>
      </Portal>,
    );
    expect(container).toContainElement(screen.getByText("Here"));
  });

  it("renders nothing on the server", () => {
    expect(
      renderToString(
        <Portal>
          <p>Layered</p>
        </Portal>,
      ),
    ).toBe("");
  });

  it("keeps the keyboard path of its children intact", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Portal>
        <button type="button" onClick={onClick}>
          Press
        </button>
      </Portal>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Press" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

itHasNoSeriousAxeViolations("Portal", () => (
  <Portal disabled>
    <button type="button">Action</button>
  </Portal>
));
