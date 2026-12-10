import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders a primary solid button by default", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });

    expect(button).toHaveAttribute("type", "button");
    // The stylesheet paints `.mild-button--solid.mild-button--primary`; without the style
    // class the button has no background and renders transparent.
    expect(button).toHaveClass("mild-button", "mild-button--primary", "mild-button--solid");
    expect(button).not.toHaveAttribute("aria-busy");
    expect(button).not.toHaveAttribute("aria-disabled");
    expect(button).toBeEnabled();
  });

  it.each([
    ["primary", ["mild-button--solid", "mild-button--primary"], ["mild-button--secondary"]],
    ["secondary", ["mild-button--solid", "mild-button--secondary"], ["mild-button--primary"]],
    ["destructive", ["mild-button--solid", "mild-button--danger"], ["mild-button--primary"]],
    ["outline", ["mild-button--outline", "mild-button--primary"], ["mild-button--solid"]],
    ["ghost", ["mild-button--ghost", "mild-button--primary"], ["mild-button--solid"]],
    ["link", ["mild-button--link", "mild-button--primary"], ["mild-button--solid"]],
  ] as const)("maps variant %s onto a style + color pair", (variant, present, absent) => {
    render(<Button variant={variant}>x</Button>);
    const button = screen.getByRole("button");
    for (const cls of present) expect(button).toHaveClass(cls);
    for (const cls of absent) expect(button).not.toHaveClass(cls);
  });

  it("lets colorScheme recolor the outline, ghost and link styles", () => {
    render(
      <Button variant="outline" colorScheme="danger">
        Delete
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveClass("mild-button--outline", "mild-button--danger");
    expect(button).not.toHaveClass("mild-button--primary");
  });

  it("while loading: sets aria-busy, blocks clicks and stays focusable", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const button = screen.getByRole("button");

    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("data-loading");
    expect(button).toHaveClass("mild-button--loading");
    // Not the `disabled` attribute: that would throw focus away mid-submit.
    expect(button).not.toHaveAttribute("disabled");

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it("shows the spinner while loading and keeps the label as the accessible name", () => {
    const { container } = render(<Button loading>Saving</Button>);
    expect(container.querySelector(".mild-button__spinner")).toHaveAttribute("aria-hidden", "true");
    // The stylesheet fades the content under the spinner; it is not removed from the DOM.
    expect(container.querySelector(".mild-button__content")).toHaveTextContent("Saving");
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-busy", "true");
  });

  it("while disabled: uses the disabled attribute and blocks clicks", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Nope
      </Button>,
    );
    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveClass("mild-button--disabled");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("calls onClick when enabled and forwards the type", () => {
    const onClick = vi.fn();
    render(
      <Button type="submit" onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("type", "submit");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("asChild renders the child element as the button, with its classes and refs", () => {
    const ref = React.createRef<HTMLButtonElement>();
    const childRef = React.createRef<HTMLAnchorElement>();
    const onClick = vi.fn();
    render(
      <Button asChild variant="outline" ref={ref} onClick={onClick}>
        <a href="#docs" ref={childRef} className="own">
          Docs
        </a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveAttribute("href", "#docs");
    expect(link).toHaveClass("mild-button", "mild-button--outline", "own");
    expect(link).not.toHaveAttribute("asChild");
    expect(link).not.toHaveAttribute("type");
    expect(link.querySelector(".mild-button__content")).toHaveTextContent("Docs");
    expect(ref.current).toBe(link);
    expect(childRef.current).toBe(link);
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("asChild while disabled: aria-disabled, out of the tab order, clicks blocked", () => {
    const onClick = vi.fn();
    const childClick = vi.fn();
    render(
      <Button asChild disabled onClick={onClick}>
        <a href="#docs" onClick={childClick}>
          Docs
        </a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link).not.toHaveAttribute("disabled");
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(childClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Button content", () => {
  it("renders the left and right icons around the label, hidden from assistive tech", () => {
    const { container } = render(
      <Button leftIcon={<svg data-testid="left" />} rightIcon={<svg data-testid="right" />}>
        Go
      </Button>,
    );
    expect(container.querySelector(".mild-button__left-icon")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByTestId("left")).toBeInTheDocument();
    expect(screen.getByTestId("right")).toBeInTheDocument();
  });

  it("asChild leaves a click the child prevented to the child", () => {
    const onClick = vi.fn();
    render(
      <Button asChild onClick={onClick}>
        <a href="#docs" onClick={(event) => event.preventDefault()}>
          Docs
        </a>
      </Button>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Docs" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
