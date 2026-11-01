import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Stepper } from "./Stepper";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const steps = [{ label: "Account" }, { label: "Address" }, { label: "Review" }];

describe("Stepper", () => {
  it("forwards its ref and passes attributes through", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Stepper ref={ref} steps={steps} data-testid="stepper" className="extra" />);
    expect(ref.current).toBe(screen.getByTestId("stepper"));
    expect(ref.current).toHaveClass("extra", "mild-stepper");
  });

  it("names each step's state in text, not only in colour", () => {
    render(<Stepper steps={steps} defaultStep={1} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Accountcompleted");
    expect(items[1]).toHaveTextContent("Addresscurrent");
    expect(items[2]).toHaveTextContent("Reviewupcoming");
  });

  it("follows a controlled step and clamps an out-of-range one", () => {
    const { rerender } = render(<Stepper steps={steps} step={0} />);
    expect(screen.getByText("Step 1 of 3: Account")).toBeInTheDocument();
    rerender(<Stepper steps={steps} step={9} />);
    expect(screen.getByText("Step 3 of 3: Review")).toBeInTheDocument();
  });

  it("is read-only text unless clickable", () => {
    render(<Stepper steps={steps} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("clicking a reachable step moves to it and reports the change once", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    render(<Stepper steps={steps} clickable onStepChange={onStepChange} />);
    await user.click(screen.getByRole("button", { name: /Review/ }));
    expect(onStepChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("Step 3 of 3: Review")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Review/ }));
    expect(onStepChange).toHaveBeenCalledTimes(1);
  });

  it("a disabled step cannot be clicked", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    render(
      <Stepper
        steps={[{ label: "A" }, { label: "B", disabled: true }, { label: "C" }]}
        defaultStep={2}
        clickable
        onStepChange={onStepChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: /B/ }));
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("keyboard: Tab reaches each enabled step and Enter activates", async () => {
    const user = userEvent.setup();
    render(<Stepper steps={steps} defaultStep={2} clickable linear />);
    await user.tab();
    expect(screen.getByRole("button", { name: /Account/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Step 1 of 3: Account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Address/ })).toBeDisabled();
  });

  it("a disabled stepper blocks every step", () => {
    render(<Stepper steps={steps} clickable disabled />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });

  it("an error step says so and a custom status text is used", () => {
    render(
      <Stepper
        steps={[{ label: "Account", error: true }, { label: "Address" }]}
        getStatusText={(status) => `(${status})`}
      />,
    );
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Account(error)");
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<Stepper steps={[]} />);
    expect(screen.getByText("No steps")).toBeInTheDocument();
    rerender(<Stepper steps={steps} loading loadingMessage="Fetching" />);
    expect(screen.getByRole("status")).toHaveTextContent("Fetching");
    rerender(<Stepper steps={steps} error onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(<Stepper steps={steps} error errorState={<p>Custom</p>} />);
    expect(screen.getByText("Custom")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("Stepper", () => <Stepper steps={steps} defaultStep={1} clickable />);
itHasNoSeriousAxeViolations("Stepper vertical", () => (
  <Stepper steps={steps} orientation="vertical" />
));
