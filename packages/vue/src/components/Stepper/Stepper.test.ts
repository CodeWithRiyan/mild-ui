import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { stepperCases } from "@mild-ui/test-cases/stepper";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Stepper, type StepperProps } from "./index";

runComponentCases(stepperCases, (c) => h(Stepper, caseProps<StepperProps>(c)));

const steps = [{ label: "Account" }, { label: "Address" }, { label: "Review" }];

describe("Stepper", () => {
  it("passes attributes and classes through to the root", () => {
    render(h(Stepper, { steps, class: "extra", "data-testid": "stepper" }));
    expect(screen.getByTestId("stepper")).toHaveClass("extra", "mild-stepper");
  });

  it("names each step's state in text, not only in colour", () => {
    render(h(Stepper, { steps, defaultStep: 1 }));
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Accountcompleted");
    expect(items[1]).toHaveTextContent("Addresscurrent");
    expect(items[2]).toHaveTextContent("Reviewupcoming");
  });

  it("follows a controlled step and clamps an out-of-range one", async () => {
    const { rerender } = render(h(Stepper, { steps, modelValue: 0 }));
    expect(screen.getByText("Step 1 of 3: Account")).toBeInTheDocument();
    await rerender({ modelValue: 9 });
    expect(screen.getByText("Step 3 of 3: Review")).toBeInTheDocument();
  });

  it("is read-only text unless clickable", () => {
    render(h(Stepper, { steps }));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("clicking a reachable step moves to it and reports the change once", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { emitted } = render(h(Stepper, { steps, clickable: true, onChange }));
    await user.click(screen.getByRole("button", { name: /Review/ }));
    expect(onChange).toHaveBeenCalledWith(2);
    expect(emitted("update:modelValue")).toEqual([[2]]);
    expect(screen.getByText("Step 3 of 3: Review")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Review/ }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("a disabled step cannot be clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      h(Stepper, {
        steps: [{ label: "A" }, { label: "B", disabled: true }, { label: "C" }],
        defaultStep: 2,
        clickable: true,
        onChange,
      }),
    );
    await user.click(screen.getByRole("button", { name: /B/ }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keyboard: Tab reaches each enabled step and Enter activates", async () => {
    const user = userEvent.setup();
    render(h(Stepper, { steps, defaultStep: 2, clickable: true, linear: true }));
    await user.tab();
    expect(screen.getByRole("button", { name: /Account/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Step 1 of 3: Account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Address/ })).toBeDisabled();
  });

  it("a disabled stepper blocks every step", () => {
    render(h(Stepper, { steps, clickable: true, disabled: true }));
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });

  it("an error step says so and a custom status text is used", () => {
    render(
      h(Stepper, {
        steps: [{ label: "Account", error: true }, { label: "Address" }],
        getStatusText: (status: string) => `(${status})`,
      }),
    );
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Account(error)");
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(h(Stepper, { steps: [] }));
    expect(screen.getByText("No steps")).toBeInTheDocument();
    await rerender({ steps, loading: true, loadingMessage: "Fetching" });
    expect(screen.getByRole("status")).toHaveTextContent("Fetching");
    await rerender({ loading: false, error: true, onRetry });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("slots replace the states", () => {
    render(h(Stepper, { steps, error: true }, { error: () => h("p", "Custom") }));
    expect(screen.getByText("Custom")).toBeInTheDocument();
    render(h(Stepper, { steps: [] }, { empty: () => h("p", "Nothing") }));
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    render(h(Stepper, { steps, loading: true }, { loading: () => h("p", "Wait") }));
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("Stepper", () =>
  h(Stepper, { steps, defaultStep: 1, clickable: true }),
);
itHasNoSeriousAxeViolations("Stepper vertical", () =>
  h(Stepper, { steps, orientation: "vertical" }),
);
