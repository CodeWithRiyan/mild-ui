import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { TimePicker } from "./TimePicker";

describe("TimePicker", () => {
  it("follows a controlled value and does not change by itself", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<TimePicker value="09:30" onValueChange={onValueChange} />);
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenCalledWith("10:30");
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute("aria-valuenow", "9");
    rerender(<TimePicker value="11:45" onValueChange={onValueChange} />);
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute("aria-valuenow", "11");
  });

  it("treats an invalid value as empty", () => {
    render(<TimePicker value="nope" />);
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute(
      "aria-valuetext",
      "Empty",
    );
  });

  it("names the group from aria-labelledby", () => {
    render(
      <>
        <span id="label">Opens at</span>
        <TimePicker aria-labelledby="label" />
      </>,
    );
    expect(screen.getByRole("group", { name: "Opens at" })).toBeInTheDocument();
  });

  it("forwards a ref and merges className", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TimePicker ref={ref} className="mine" />);
    expect(ref.current).toHaveClass("mild-time-picker", "mine");
  });

  it("ignores unrelated keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TimePicker defaultValue="09:30" onValueChange={onValueChange} />);
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await user.keyboard("{Escape}x{Control>}{ArrowUp}{/Control}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  itHasNoSeriousAxeViolations("TimePicker", () => (
    <TimePicker aria-label="Start" defaultValue="09:30" />
  ));
});
