import * as React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Portal } from "./Portal";

afterEach(() => {
  document.querySelectorAll("[data-target]").forEach((node) => node.remove());
});

describe("Portal", () => {
  it("renders its children into document.body, outside the render container", () => {
    const { container } = render(
      <section>
        <Portal>
          <p>Moved</p>
        </Portal>
      </section>,
    );
    const moved = screen.getByText("Moved");
    expect(moved.parentElement).toBe(document.body);
    expect(container.contains(moved)).toBe(false);
  });

  it("keeps the children in the React tree: context and events cross the portal", () => {
    const Theme = React.createContext("none");
    const clicks: string[] = [];
    render(
      <Theme.Provider value="dark">
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div onClick={() => clicks.push("parent")}>
          <Portal>
            <Theme.Consumer>
              {(value) => (
                <button type="button" onClick={() => clicks.push("button")}>
                  {value}
                </button>
              )}
            </Theme.Consumer>
          </Portal>
        </div>
      </Theme.Provider>,
    );
    const button = screen.getByRole("button", { name: "dark" });
    button.click();
    expect(clicks).toEqual(["button", "parent"]);
  });

  it("renders into a given container, or the one a function returns", () => {
    const target = document.createElement("div");
    target.setAttribute("data-target", "");
    document.body.append(target);
    const { rerender } = render(
      <Portal container={target}>
        <p>In the target</p>
      </Portal>,
    );
    expect(target).toContainElement(screen.getByText("In the target"));

    rerender(
      <Portal container={() => target}>
        <p>Through a function</p>
      </Portal>,
    );
    expect(target).toContainElement(screen.getByText("Through a function"));
  });

  it("calls the container function after mount, so it finds an element rendered alongside", () => {
    render(
      <>
        <div id="sibling-target" />
        <Portal container={() => document.getElementById("sibling-target")}>
          <p>Next door</p>
        </Portal>
      </>,
    );
    expect(screen.getByText("Next door").parentElement).toHaveAttribute("id", "sibling-target");
  });

  it("finds a ref to an element rendered after the Portal", () => {
    function Demo() {
      const target = React.useRef<HTMLDivElement>(null);
      return (
        <>
          <Portal container={() => target.current}>
            <p>Forward</p>
          </Portal>
          <div ref={target} id="later-target" />
        </>
      );
    }
    render(<Demo />);
    expect(screen.getByText("Forward").parentElement).toHaveAttribute("id", "later-target");
  });

  it("renders nothing when the container function finds none", () => {
    render(
      <Portal container={() => null}>
        <p>Nowhere</p>
      </Portal>,
    );
    expect(screen.queryByText("Nowhere")).toBeNull();
  });

  it("disabled renders the children in place", () => {
    const { container } = render(
      <Portal disabled>
        <p>Here</p>
      </Portal>,
    );
    expect(container.firstElementChild).toBe(screen.getByText("Here"));
  });

  it("removes its children from the container when it unmounts", () => {
    const { unmount } = render(
      <Portal>
        <p>Temporary</p>
      </Portal>,
    );
    expect(screen.getByText("Temporary")).toBeInTheDocument();
    unmount();
    expect(screen.queryByText("Temporary")).toBeNull();
  });
});
