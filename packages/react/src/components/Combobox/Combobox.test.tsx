import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { ComboboxOption } from "../../types";
import { Combobox, type ComboboxProps } from "./Combobox";

const FRUIT: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "pineapple", label: "Pineapple" },
];

function renderCombobox(props: Partial<ComboboxProps> = {}) {
  return render(<Combobox options={FRUIT} aria-label="Fruit" {...props} />);
}

const input = () => screen.getByRole("combobox", { name: "Fruit" });

describe("Combobox", () => {
  it("renders a closed combobox that announces a listbox popup", () => {
    renderCombobox({ placeholder: "Pick a fruit" });
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(input()).toHaveAttribute("aria-haspopup", "listbox");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(input()).toHaveAttribute("placeholder", "Pick a fruit");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens and filters while typing, and announces the result count", async () => {
    const user = userEvent.setup();
    renderCombobox();
    await user.type(input(), "apple");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Apple",
      "Pineapple",
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("2 results available");
    await user.clear(input());
    await user.type(input(), "che");
    expect(screen.getByRole("status")).toHaveTextContent("1 result available");
  });

  it("walks the options with the arrow keys, skipping disabled ones, and picks with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ onValueChange });
    await user.click(input());
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Apple" }).id,
    );
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "Cherry" })).toHaveAttribute("data-active", "true");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("cherry");
    expect(input()).toHaveValue("Cherry");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it("opens on the last option with ArrowUp", async () => {
    const user = userEvent.setup();
    renderCombobox();
    await user.click(input());
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { name: "Pineapple" })).toHaveAttribute(
      "data-active",
      "true",
    );
  });

  it("closes on Escape and keeps focus in the input", async () => {
    const user = userEvent.setup();
    renderCombobox();
    await user.type(input(), "a");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Combobox options={FRUIT} aria-label="Fruit" />
        <button type="button">Outside</button>
      </>,
    );
    await user.type(input(), "a");
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("picks an option with the mouse without leaving the input", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ onValueChange });
    await user.type(input(), "pine");
    await user.click(screen.getByRole("option", { name: "Pineapple" }));
    expect(onValueChange).toHaveBeenCalledWith("pineapple");
    expect(input()).toHaveValue("Pineapple");
    expect(input()).toHaveFocus();
  });

  it("does not select a disabled option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ onValueChange });
    await user.type(input(), "ban");
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-disabled", "true");
  });

  it("submits the surrounding form on Enter when nothing is highlighted", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onValueChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Combobox options={FRUIT} aria-label="Fruit" onValueChange={onValueChange} />
        <button type="submit">Go</button>
      </form>,
    );
    await user.type(input(), "zz{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("toggles the list with the button", async () => {
    const user = userEvent.setup();
    renderCombobox({ toggleLabel: "Show fruit" });
    const toggle = screen.getByRole("button", { name: "Show fruit" });
    await user.click(toggle);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveFocus();
    await user.click(toggle);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("shows every option again when reopened after a pick", async () => {
    const user = userEvent.setup();
    renderCombobox({ defaultValue: "apple" });
    expect(input()).toHaveValue("Apple");
    await user.keyboard("{Tab}");
    await user.click(input());
    await user.keyboard("{ArrowDown}");
    expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length);
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
  });

  it("drops the selection when the text changes, and reverts the text on blur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <Combobox
          options={FRUIT}
          aria-label="Fruit"
          defaultValue="apple"
          onValueChange={onValueChange}
        />
        <button type="button">Other</button>
      </>,
    );
    await user.type(input(), "x");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await user.click(screen.getByRole("button", { name: "Other" }));
    expect(input()).toHaveValue("");
  });

  it("keeps free text with allowCustomValue and submits it", async () => {
    const user = userEvent.setup();
    const { container } = renderCombobox({ allowCustomValue: true, name: "fruit" });
    await user.type(input(), "durian");
    await user.keyboard("{Tab}");
    expect(input()).toHaveValue("durian");
    expect(container.querySelector<HTMLInputElement>('input[name="fruit"]')).toHaveValue("durian");
  });

  it("submits the selected value, not the label, through the named hidden input", async () => {
    const user = userEvent.setup();
    const { container } = renderCombobox({ name: "fruit", defaultValue: "cherry" });
    expect(container.querySelector<HTMLInputElement>('input[name="fruit"]')).toHaveValue("cherry");
    await user.clear(input());
    expect(container.querySelector<HTMLInputElement>('input[name="fruit"]')).toHaveValue("");
  });

  it("is controlled through value, inputValue and open", async () => {
    const user = userEvent.setup();
    const onInputChange = vi.fn();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Combobox
        options={FRUIT}
        aria-label="Fruit"
        inputValue="che"
        value={null}
        open={false}
        onInputChange={onInputChange}
        onOpenChange={onOpenChange}
      />,
    );
    expect(input()).toHaveValue("che");
    await user.type(input(), "r");
    expect(onInputChange).toHaveBeenCalledWith("cher");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    rerender(
      <Combobox options={FRUIT} aria-label="Fruit" inputValue="che" value={null} open={true} />,
    );
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("supports async options: no local filter, loading, results, error", async () => {
    const user = userEvent.setup();
    function Async(): React.ReactElement {
      const [options, setOptions] = React.useState<ComboboxOption[]>([]);
      const [loading, setLoading] = React.useState(false);
      const [failed, setFailed] = React.useState(false);
      return (
        <Combobox
          aria-label="Fruit"
          options={options}
          filter={null}
          loading={loading}
          error={failed}
          onInputChange={(text) => {
            setFailed(text === "boom");
            setLoading(text === "slow");
            setOptions(text === "go" ? [{ value: "zz", label: "Remote result" }] : []);
          }}
        />
      );
    }
    render(<Async />);
    await user.type(input(), "slow");
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByText("Loading…").length).toBeGreaterThan(0);
    await user.clear(input());
    await user.type(input(), "go");
    expect(screen.getByRole("option", { name: "Remote result" })).toBeInTheDocument();
    expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-busy");
    await user.clear(input());
    await user.type(input(), "boom");
    expect(screen.getAllByText("Could not load the options").length).toBeGreaterThan(0);
    await user.clear(input());
    await user.type(input(), "none");
    expect(screen.getAllByText("No results").length).toBeGreaterThan(0);
  });

  it("uses custom messages and a custom result count formatter", async () => {
    const user = userEvent.setup();
    renderCombobox({
      emptyMessage: "Nothing here",
      formatResultCount: (count) => `${count} hasil`,
    });
    await user.type(input(), "a");
    expect(screen.getByRole("status")).toHaveTextContent("3 hasil");
    await user.type(input(), "zzz");
    expect(screen.getAllByText("Nothing here").length).toBeGreaterThan(0);
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    renderCombobox({ disabled: true });
    expect(input()).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("marks the field invalid, applies size and className, and forwards the ref", () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = renderCombobox({ invalid: true, size: "lg", className: "mine", ref });
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(container.firstElementChild).toHaveClass(
      "mild-combobox",
      "mild-combobox--lg",
      "mild-combobox--invalid",
      "mine",
    );
    expect(ref.current).toBe(input());
  });

  it("calls the ref callback and the consumer's onBlur", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    const onBlur = vi.fn();
    renderCombobox({ ref, onBlur });
    expect(ref).toHaveBeenCalledWith(input());
    await user.click(input());
    await user.tab();
    expect(onBlur).toHaveBeenCalled();
  });

  it("names the listbox after the input, or by listLabel", async () => {
    const user = userEvent.setup();
    const { unmount } = renderCombobox();
    await user.type(input(), "a");
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
    unmount();
    renderCombobox({ listLabel: "Fruit suggestions" });
    await user.type(input(), "a");
    expect(screen.getByRole("listbox", { name: "Fruit suggestions" })).toBeInTheDocument();
  });

  it("opens by default with defaultOpen", async () => {
    renderCombobox({ defaultOpen: true });
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length));
    expect(input()).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
  });

  it("keeps a selected label after the options are replaced", () => {
    const { rerender } = render(
      <Combobox options={FRUIT} aria-label="Fruit" defaultValue="apple" />,
    );
    rerender(<Combobox options={[]} aria-label="Fruit" defaultValue="apple" />);
    act(() => undefined);
    expect(input()).toHaveValue("Apple");
  });
});

itHasNoSeriousAxeViolations("Combobox", () => (
  <Combobox options={FRUIT} aria-label="Fruit" defaultOpen />
));
