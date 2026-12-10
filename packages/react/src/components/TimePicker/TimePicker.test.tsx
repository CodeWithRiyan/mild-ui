import * as React from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./TimePicker";

const hour = () => screen.getByRole("spinbutton", { name: "Hour" });
const minute = () => screen.getByRole("spinbutton", { name: "Minute" });

describe("TimePicker", () => {
  it("controlled: a value from the parent shows; a half-set time stays while it is null", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<TimePicker value="08:15" onValueChange={onValueChange} />);
    expect(hour()).toHaveTextContent("08");
    rerender(<TimePicker value="23:45" onValueChange={onValueChange} />);
    expect(hour()).toHaveTextContent("23");
    expect(minute()).toHaveTextContent("45");
    act(() => minute().focus());
    await user.keyboard("{Delete}");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    rerender(<TimePicker value={null} onValueChange={onValueChange} />);
    expect(hour()).toHaveTextContent("23");
    expect(minute()).toHaveTextContent("--");
    expect(minute()).toHaveAttribute("data-placeholder");
    rerender(<TimePicker value="07:00" onValueChange={onValueChange} />);
    expect(hour()).toHaveTextContent("07");
    expect(minute()).toHaveTextContent("00");
  });

  it("minuteStep, read-only, a name and the parts' class names", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLDivElement>();
    const { container, rerender } = render(
      <TimePicker
        ref={ref}
        defaultValue="10:00"
        minuteStep={15}
        name="at"
        className="mine"
        ui={{ segment: "s", separator: "sep" }}
      />,
    );
    expect(ref.current).toHaveClass("mild-time-picker", "mine");
    expect(hour()).toHaveClass("s");
    expect(container.querySelector(".mild-time-picker__separator")).toHaveClass("sep");
    act(() => minute().focus());
    await user.keyboard("{ArrowUp}");
    expect(minute()).toHaveTextContent("15");
    expect(container.querySelector('input[name="at"]')).toHaveValue("10:15");
    rerender(<TimePicker defaultValue="10:00" readOnly invalid name="at" />);
    await user.keyboard("{ArrowUp}");
    expect(minute()).toHaveTextContent("15");
    expect(minute()).toHaveAttribute("aria-readonly", "true");
    expect(minute()).toHaveAttribute("aria-invalid", "true");
    expect(ref.current).toBeNull();
  });

  it("clicked, the button lists hours 00-12 and minutes 00-59; a click on each picks", async () => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <TimePicker
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        ui={{ trigger: "t", popover: "p" }}
      />,
    );
    const button = screen.getByRole("button", { name: "Choose time" });
    expect(button).toHaveClass("t");
    await user.click(button);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    const hours = screen.getByRole("listbox", { name: "Hours" });
    const minutes = screen.getByRole("listbox", { name: "Minutes" });
    expect(hours).toHaveFocus();
    expect(screen.getByRole("dialog")).toHaveClass("mild-time-picker__popover", "p");
    expect(
      within(hours)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(Array.from({ length: 13 }, (_, hour) => String(hour).padStart(2, "0")));
    expect(within(minutes).getAllByRole("option")).toHaveLength(60);
    await user.click(within(hours).getByRole("option", { name: "07" }));
    expect(minutes).toHaveFocus();
    expect(hour()).toHaveTextContent("07");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(within(minutes).getByRole("option", { name: "45" }));
    expect(onValueChange).toHaveBeenLastCalledWith("07:45");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(button).toHaveFocus();

    // 12 leaves 00 as the only minute: 12:45 cannot be picked.
    await user.click(button);
    await user.click(within(hours).getByRole("option", { name: "12" }));
    expect(onValueChange).toHaveBeenLastCalledWith("12:00");
    expect(within(minutes).getByRole("option", { name: "45" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(within(minutes).getByRole("option", { name: "00" })).not.toHaveAttribute(
      "aria-disabled",
    );
    await user.click(within(minutes).getByRole("option", { name: "45" }));
    expect(onValueChange).toHaveBeenLastCalledWith("12:00");
    expect(minute()).toHaveAttribute("aria-readonly", "true");
    await user.keyboard("{Escape}");
    expect(button).toHaveFocus();
  });

  it("min and max bound the lists and the segments", async () => {
    const user = userEvent.setup();
    render(<TimePicker min="08:30" max="17:45" defaultValue="17:00" defaultOpen />);
    await act(async () => {});
    const hours = screen.getByRole("listbox", { name: "Hours" });
    const options = within(hours).getAllByRole("option");
    expect(options[0]).toHaveTextContent("08");
    expect(options.at(-1)).toHaveTextContent("17");
    const minutes = screen.getByRole("listbox", { name: "Minutes" });
    expect(within(minutes).getByRole("option", { name: "50" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(within(hours).getByRole("option", { name: "08" }));
    expect(within(minutes).getByRole("option", { name: "10" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(hour()).toHaveAttribute("aria-valuemin", "8");
    expect(minute()).toHaveAttribute("aria-valuemin", "30");
  });
});
