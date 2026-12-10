import { nextTick } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./index";
import { timePickerCases } from "@mild-ui/test-cases/time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(timePickerCases, rendererFor(timePickerCases));

const hour = () => screen.getByRole("spinbutton", { name: "Hour" });
const minute = () => screen.getByRole("spinbutton", { name: "Minute" });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("TimePicker", () => {
  it("controlled: a value from the parent shows; a half-set time stays while it is null", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(TimePicker, {
      props: { modelValue: "08:15", "onUpdate:modelValue": onUpdate },
    });
    await settle();
    expect(hour()).toHaveTextContent("08");
    await rerender({ modelValue: "23:45" });
    await settle();
    expect(hour()).toHaveTextContent("23");
    expect(minute()).toHaveTextContent("45");
    minute().focus();
    await user.keyboard("{Delete}");
    expect(onUpdate).toHaveBeenLastCalledWith(null);
    await rerender({ modelValue: null });
    await settle();
    expect(hour()).toHaveTextContent("23");
    expect(minute()).toHaveTextContent("--");
    expect(minute()).toHaveAttribute("data-placeholder");
    await rerender({ modelValue: "07:00" });
    await settle();
    expect(hour()).toHaveTextContent("07");
    expect(minute()).toHaveTextContent("00");
  });

  it("minuteStep, read-only, a name and the parts' class names", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(TimePicker, {
      props: {
        defaultValue: "10:00",
        minuteStep: 15,
        name: "at",
        ui: { segment: "s", separator: "sep" },
      },
      attrs: { class: "mine" },
    });
    await settle();
    expect(container.querySelector(".mild-time-picker")).toHaveClass("mine");
    expect(hour()).toHaveClass("s");
    expect(container.querySelector(".mild-time-picker__separator")).toHaveClass("sep");
    minute().focus();
    await user.keyboard("{ArrowUp}");
    await settle();
    expect(minute()).toHaveTextContent("15");
    expect(container.querySelector('input[name="at"]')).toHaveValue("10:15");
    await rerender({ readOnly: true, invalid: true });
    await settle();
    await user.keyboard("{ArrowUp}");
    expect(minute()).toHaveTextContent("15");
    expect(minute()).toHaveAttribute("aria-readonly", "true");
    expect(minute()).toHaveAttribute("aria-invalid", "true");
  });

  it("clicked, the button lists hours 00-12 and minutes 00-59; a click on each picks", async () => {
    const onUpdate = vi.fn();
    const onOpen = vi.fn();
    const user = userEvent.setup();
    render(TimePicker, {
      props: {
        "onUpdate:modelValue": onUpdate,
        "onUpdate:open": onOpen,
        ui: { trigger: "t", popover: "p" },
      },
    });
    await settle();
    const button = screen.getByRole("button", { name: "Choose time" });
    expect(button).toHaveClass("t");
    await user.click(button);
    await settle();
    expect(onOpen).toHaveBeenLastCalledWith(true);
    const hours = screen.getByRole("listbox", { name: "Hours" });
    const minutes = screen.getByRole("listbox", { name: "Minutes" });
    expect(hours).toHaveFocus();
    expect(screen.getByRole("dialog")).toHaveClass("mild-time-picker__popover", "p");
    expect(
      within(hours)
        .getAllByRole("option")
        .map((option) => option.textContent?.trim()),
    ).toEqual(Array.from({ length: 13 }, (_, hour) => String(hour).padStart(2, "0")));
    expect(within(minutes).getAllByRole("option")).toHaveLength(60);
    await user.click(within(hours).getByRole("option", { name: "07" }));
    await settle();
    expect(minutes).toHaveFocus();
    expect(hour()).toHaveTextContent("07");
    expect(onUpdate).not.toHaveBeenCalled();
    await user.click(within(minutes).getByRole("option", { name: "45" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("07:45");
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(button).toHaveFocus();

    // 12 leaves 00 as the only minute: 12:45 cannot be picked.
    await user.click(button);
    await settle();
    await user.click(within(hours).getByRole("option", { name: "12" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("12:00");
    expect(within(minutes).getByRole("option", { name: "45" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(within(minutes).getByRole("option", { name: "00" })).not.toHaveAttribute(
      "aria-disabled",
    );
    await user.click(within(minutes).getByRole("option", { name: "45" }));
    expect(onUpdate).toHaveBeenLastCalledWith("12:00");
    expect(minute()).toHaveAttribute("aria-readonly", "true");
    await user.keyboard("{Escape}");
    await settle();
    expect(button).toHaveFocus();
  });

  it("min and max bound the lists and the segments", async () => {
    const user = userEvent.setup();
    render(TimePicker, {
      props: { min: "08:30", max: "17:45", defaultValue: "17:00", defaultOpen: true },
    });
    await settle();
    const hours = screen.getByRole("listbox", { name: "Hours" });
    const options = within(hours).getAllByRole("option");
    expect(options[0]).toHaveTextContent("08");
    expect(options[options.length - 1]).toHaveTextContent("17");
    const minutes = screen.getByRole("listbox", { name: "Minutes" });
    expect(within(minutes).getByRole("option", { name: "50" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(within(hours).getByRole("option", { name: "08" }));
    await settle();
    expect(within(minutes).getByRole("option", { name: "10" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(hour()).toHaveAttribute("aria-valuemin", "8");
    expect(minute()).toHaveAttribute("aria-valuemin", "30");
  });
});
