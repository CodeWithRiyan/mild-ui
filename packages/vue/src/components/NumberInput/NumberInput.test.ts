import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./index";
import { numberInputCases } from "@mild-ui/test-cases/number-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(numberInputCases, rendererFor(numberInputCases));

const field = () => screen.getByRole("spinbutton");
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("NumberInput", () => {
  it("reads what is typed in the locale: 1.500 is fifteen hundred in id-ID", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(
      h(NumberInput, { "aria-label": "Amount", locale: "id-ID", "onUpdate:modelValue": onUpdate }),
    );
    await settle();
    await user.type(field(), "1.500");
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(1500);
    expect(field()).toHaveValue("1.500");
    expect(field()).toHaveAttribute("aria-valuenow", "1500");

    await user.clear(field());
    await user.type(field(), "2,75");
    await user.keyboard("{Enter}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(2.75);
    expect(field()).toHaveValue("2,75");
  });

  it("arrows and the buttons step; the buttons say when a bound is reached", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(
      h(NumberInput, {
        "aria-label": "Quantity",
        defaultValue: 9,
        max: 10,
        "onUpdate:modelValue": onUpdate,
      }),
    );
    await settle();
    field().focus();
    await user.keyboard("{ArrowUp}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(10);
    const increase = screen.getByRole("button", { name: "Increase" });
    expect(increase).toHaveAttribute("aria-disabled", "true");
    await fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    await settle();
    expect(field()).toHaveValue("9");
    expect(increase).not.toHaveAttribute("aria-disabled");
  });

  it("formats with formatOptions and submits the number", async () => {
    const user = userEvent.setup();
    const { container } = render(
      h(NumberInput, {
        "aria-label": "Price",
        defaultValue: 1234.5,
        locale: "en-US",
        formatOptions: { style: "currency", currency: "USD" },
        name: "price",
      }),
    );
    await settle();
    expect(field()).toHaveValue("$1,234.50");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("1234.5");
    await user.clear(field());
    await user.type(field(), "$20");
    await user.tab();
    await settle();
    expect(field()).toHaveValue("$20.00");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("20");
  });

  it("follows v-model; an empty field is null", async () => {
    const value = ref<number | null>(3);
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(
      defineComponent({
        setup: () => () =>
          h(NumberInput, {
            "aria-label": "Quantity",
            modelValue: value.value,
            "onUpdate:modelValue": onUpdate,
          }),
      }),
    );
    await settle();
    await user.clear(field());
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(null);
    expect(field()).toHaveValue("3");
    value.value = null;
    await settle();
    expect(field()).toHaveValue("");
    expect(field()).not.toHaveAttribute("aria-valuenow");
  });

  it("invalid, disabled, read-only, sizes, and no stepper", async () => {
    const { container, unmount } = render(
      h(NumberInput, { "aria-label": "Quantity", invalid: true, disabled: true, size: "lg" }),
    );
    await settle();
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("mild-number-input--lg");
    expect(root).toHaveAttribute("data-invalid");
    expect(root).toHaveAttribute("data-disabled");
    expect(field()).toBeDisabled();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    unmount();
    render(h(NumberInput, { "aria-label": "Quantity", readOnly: true, hideStepper: true }));
    await settle();
    expect(field()).toHaveAttribute("readonly");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
