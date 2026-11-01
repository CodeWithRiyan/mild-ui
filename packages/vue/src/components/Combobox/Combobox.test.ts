import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { comboboxCases } from "@mild-ui/test-cases/combobox";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { Combobox, type ComboboxOption } from "./index";

const FRUIT: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "pineapple", label: "Pineapple" },
];

const combo = (props: Record<string, unknown> = {}) =>
  h(Combobox, { options: FRUIT, "aria-label": "Fruit", ...props });
async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => combo(props)));
  await nextTick();
  return view;
}
const input = () => screen.getByRole("combobox", { name: "Fruit" });
const names = () => screen.getAllByRole("option").map((option) => option.textContent?.trim());

runComponentCases(comboboxCases, (c) =>
  h(Combobox, {
    options: [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ],
    "aria-label": "Fruit",
    ...caseProps(c),
  }),
);

describe("Combobox", () => {
  it("opens and filters while typing and announces the count", async () => {
    const user = userEvent.setup();
    await mount();
    await user.type(input(), "apple");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(names()).toEqual(["Apple", "Pineapple"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 results available");
    await user.clear(input());
    await user.type(input(), "che");
    expect(screen.getByRole("status")).toHaveTextContent("1 result available");
  });

  it("walks with arrows, skips disabled options and picks with Enter", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ "onUpdate:modelValue": onUpdate });
    await user.click(input());
    await user.keyboard("{ArrowDown}");
    await nextTick();
    expect(input()).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Apple" }).id,
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onUpdate).toHaveBeenCalledWith("cherry");
    expect(input()).toHaveValue("Cherry");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens on the last option with ArrowUp, closes with Escape", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(input());
    await user.keyboard("{ArrowUp}");
    await nextTick();
    expect(screen.getByRole("option", { name: "Pineapple" })).toHaveAttribute(
      "data-active",
      "true",
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it("picks with the mouse and closes on a press outside", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      asComponent(() => [
        combo({ "onUpdate:modelValue": onUpdate }),
        h("button", { type: "button" }, "Outside"),
      ]),
    );
    await nextTick();
    await user.type(input(), "pine");
    await user.click(screen.getByRole("option", { name: "Pineapple" }));
    expect(onUpdate).toHaveBeenCalledWith("pineapple");
    await user.clear(input());
    await user.type(input(), "a");
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not select a disabled option", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ "onUpdate:modelValue": onUpdate });
    await user.type(input(), "ban");
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("submits the form on Enter with nothing highlighted", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(
      asComponent(() => h("form", { onSubmit }, [combo(), h("button", { type: "submit" }, "Go")])),
    );
    await nextTick();
    await user.type(input(), "zz{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("toggles with the button", async () => {
    const user = userEvent.setup();
    await mount();
    const toggle = screen.getByRole("button", { name: "Toggle options" });
    await user.click(toggle);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(input()).toHaveFocus();
    await user.click(toggle);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("drops the selection on edit and reverts the text on blur", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      asComponent(() => [
        combo({ defaultValue: "apple", "onUpdate:modelValue": onUpdate }),
        h("button", { type: "button" }, "Other"),
      ]),
    );
    await nextTick();
    expect(input()).toHaveValue("Apple");
    await user.type(input(), "x");
    expect(onUpdate).toHaveBeenLastCalledWith(null);
    await user.click(screen.getByRole("button", { name: "Other" }));
    expect(input()).toHaveValue("");
  });

  it("keeps free text with allowCustomValue and submits it by name", async () => {
    const user = userEvent.setup();
    const { container } = await mount({ allowCustomValue: true, name: "fruit" });
    await user.type(input(), "durian");
    await user.tab();
    expect(input()).toHaveValue("durian");
    expect(container.querySelector<HTMLInputElement>('input[name="fruit"]')).toHaveValue("durian");
  });

  it("submits the selected value, not the label", async () => {
    const { container } = await mount({ name: "fruit", defaultValue: "cherry" });
    expect(container.querySelector<HTMLInputElement>('input[name="fruit"]')).toHaveValue("cherry");
  });

  it("is controlled through modelValue, inputValue and open", async () => {
    const user = userEvent.setup();
    const onInput = vi.fn();
    const onOpen = vi.fn();
    await mount({
      inputValue: "che",
      modelValue: null,
      open: false,
      "onUpdate:inputValue": onInput,
      "onUpdate:open": onOpen,
    });
    expect(input()).toHaveValue("che");
    await user.type(input(), "r");
    expect(onInput).toHaveBeenCalledWith("cher");
    expect(onOpen).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports async options: loading, results, error, empty", async () => {
    const user = userEvent.setup();
    const Async = defineComponent({
      setup() {
        const options = ref<ComboboxOption[]>([]);
        const loading = ref(false);
        const failed = ref(false);
        const onInput = (text: string) => {
          failed.value = text === "boom";
          loading.value = text === "slow";
          options.value = text === "go" ? [{ value: "zz", label: "Remote result" }] : [];
        };
        return () =>
          h(Combobox, {
            "aria-label": "Fruit",
            options: options.value,
            filter: null,
            loading: loading.value,
            error: failed.value,
            "onUpdate:inputValue": onInput,
          });
      },
    });
    render(Async);
    await nextTick();
    await user.type(input(), "slow");
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByText("Loading…").length).toBeGreaterThan(0);
    await user.clear(input());
    await user.type(input(), "go");
    expect(screen.getByRole("option", { name: "Remote result" })).toBeInTheDocument();
    await user.clear(input());
    await user.type(input(), "boom");
    expect(screen.getAllByText("Could not load the options").length).toBeGreaterThan(0);
    await user.clear(input());
    await user.type(input(), "none");
    expect(screen.getAllByText("No results").length).toBeGreaterThan(0);
  });

  it("uses a custom count formatter and list label", async () => {
    const user = userEvent.setup();
    await mount({ formatResultCount: (n: number) => `${n} hasil`, listLabel: "Saran" });
    await user.type(input(), "a");
    expect(screen.getByRole("status")).toHaveTextContent("3 hasil");
    expect(screen.getByRole("listbox", { name: "Saran" })).toBeInTheDocument();
  });

  it("does not open when disabled; marks invalid; class goes to the field", async () => {
    const user = userEvent.setup();
    const { container } = await mount({
      disabled: true,
      invalid: true,
      class: "mine",
      required: true,
    });
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(container.firstElementChild).toHaveClass("mild-combobox--invalid", "mine");
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens by default with defaultOpen", async () => {
    await mount({ defaultOpen: true });
    await nextTick();
    expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length);
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("Combobox", () => combo({ defaultOpen: true }));
