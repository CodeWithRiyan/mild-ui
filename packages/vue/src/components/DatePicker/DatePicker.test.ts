import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./index";
import { datePickerCases } from "@mild-ui/test-cases/date-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(datePickerCases, rendererFor(datePickerCases));

const field = () => screen.getByRole("textbox") as HTMLInputElement;
const button = () => screen.getByRole("button", { name: "Choose date" });
const cell = (name: string) => screen.getByRole("gridcell", { name });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("DatePicker", () => {
  it("reads a typed date in the locale's order when the field is left or on Enter", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(DatePicker, {
      props: { locale: "id-ID", "onUpdate:modelValue": onUpdate },
      attrs: { "aria-label": "Due" },
    });
    await settle();
    expect(field()).toHaveAttribute("placeholder", "dd/mm/yyyy");
    await user.type(field(), "31-01-2025");
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("2025-01-31");
    expect(field()).toHaveValue("31/1/2025");

    await user.clear(field());
    await user.type(field(), "2025-02-03{Enter}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("2025-02-03");
    expect(field()).toHaveValue("3/2/2025");

    await user.clear(field());
    await user.tab();
    expect(onUpdate).toHaveBeenLastCalledWith(null);
    expect(onUpdate).toHaveBeenCalledTimes(3);
  });

  it("a text that is not an available date is invalid and keeps the value", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const { container } = render(DatePicker, {
      props: {
        defaultValue: "2025-01-15",
        max: "2025-12-31",
        locale: "en-US",
        name: "due",
        "onUpdate:modelValue": onUpdate,
      },
      attrs: { "aria-label": "Due" },
    });
    await settle();
    await user.clear(field());
    await user.type(field(), "2/30/2025");
    await user.tab();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".mild-date-picker")).toHaveAttribute("data-invalid");
    await user.clear(field());
    await user.type(field(), "1/1/2026{Enter}");
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(onUpdate).not.toHaveBeenCalled();
    expect(container.querySelector('input[type="hidden"]')).toHaveValue("2025-01-15");
    await user.clear(field());
    await user.type(field(), "1/15/2025");
    await user.tab();
    expect(field()).not.toHaveAttribute("aria-invalid");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("a click on a day picks it and closes; a value from the parent rewrites the text", async () => {
    const onUpdate = vi.fn();
    const onOpen = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(DatePicker, {
      props: {
        modelValue: "2025-01-15",
        locale: "en-US",
        "onUpdate:modelValue": onUpdate,
        "onUpdate:open": onOpen,
      },
      attrs: { "aria-label": "Due" },
    });
    await settle();
    await user.click(button());
    await settle();
    expect(onOpen).toHaveBeenLastCalledWith(true);
    expect(cell("Wednesday, January 15, 2025")).toHaveFocus();
    await user.click(cell("Friday, January 24, 2025"));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("2025-01-24");
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(button()).toHaveFocus();
    await rerender({ modelValue: "2025-01-24" });
    await settle();
    expect(field()).toHaveValue("1/24/2025");
    await rerender({ modelValue: null });
    await settle();
    expect(field()).toHaveValue("");
  });

  it("reopening starts on the value's month again; picking the same day changes nothing", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(DatePicker, {
      props: { defaultValue: "2025-01-15", locale: "en-US", "onUpdate:modelValue": onUpdate },
      attrs: { "aria-label": "Due" },
    });
    await settle();
    await user.click(button());
    await settle();
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName("February 2025");
    await user.keyboard("{Escape}");
    await settle();
    await user.click(button());
    await settle();
    expect(screen.getByRole("grid")).toHaveAccessibleName("January 2025");
    await user.keyboard("{Enter}");
    await settle();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(field()).toHaveValue("1/15/2025");
  });

  it("disabled and read-only fields cannot open the calendar", async () => {
    const { rerender } = render(DatePicker, {
      props: { disabled: true },
      attrs: { "aria-label": "Due" },
    });
    expect(button()).toBeDisabled();
    await rerender({ disabled: false, readOnly: true });
    expect(button()).toBeDisabled();
    expect(field()).toHaveAttribute("readonly");
  });

  it("attributes go to the input; a placeholder can be given; ui names the parts", async () => {
    const onBlur = vi.fn();
    const user = userEvent.setup();
    render(DatePicker, {
      props: {
        placeholder: "When?",
        defaultOpen: true,
        buttonLabel: "Open calendar",
        ui: { root: "r", trigger: "t", popover: "p", calendar: { grid: "g" } },
      },
      attrs: { "aria-label": "Due", class: "mine", onBlur },
    });
    await settle();
    expect(field()).toHaveClass("mild-date-picker__field", "mine");
    expect(field()).toHaveAttribute("placeholder", "When?");
    expect(field().parentElement).toHaveClass("r");
    expect(screen.getByRole("button", { name: "Open calendar" })).toHaveClass("t");
    expect(screen.getByRole("dialog")).toHaveClass("mild-date-picker__popover", "p");
    expect(screen.getByRole("grid")).toHaveClass("g");
    await user.keyboard("{Escape}");
    field().focus();
    await user.tab();
    expect(onBlur).toHaveBeenCalled();
  });
});
