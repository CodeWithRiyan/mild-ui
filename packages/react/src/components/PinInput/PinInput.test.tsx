import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PinInput } from "./PinInput";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const cell = (position: number, length = 4): HTMLElement =>
  screen.getByRole("textbox", { name: `Digit ${position} of ${length}` });

describe("PinInput (driven by @mild-ui/primitives/pin-input)", () => {
  it("spreads a pasted code over the cells and completes", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onValueChange = vi.fn();
    render(
      <PinInput
        aria-label="Code"
        length={4}
        onComplete={onComplete}
        onValueChange={onValueChange}
      />,
    );

    await user.click(cell(2));
    await user.paste("1234");

    expect([1, 2, 3, 4].map((position) => (cell(position) as HTMLInputElement).value)).toEqual([
      "1",
      "2",
      "3",
      "4",
    ]);
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("takes a code autofilled into one cell, as the OS one-time-code suggestion does", async () => {
    const onComplete = vi.fn();
    render(<PinInput aria-label="Code" length={4} onComplete={onComplete} />);

    const first = cell(1) as HTMLInputElement;
    act(() => {
      first.value = "5678";
      first.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(onComplete).toHaveBeenCalledWith("5678");
    expect((cell(4) as HTMLInputElement).value).toBe("8");
  });

  it("follows the controlled code", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <PinInput aria-label="Code" length={4} value="12" onValueChange={vi.fn()} />,
    );
    await user.click(cell(3));
    await user.keyboard("9");
    expect((cell(3) as HTMLInputElement).value).toBe("");

    rerender(<PinInput aria-label="Code" length={4} value="1234" onValueChange={vi.fn()} />);
    expect((cell(4) as HTMLInputElement).value).toBe("4");
  });

  it("rebuilds when the length changes", () => {
    const { rerender } = render(<PinInput aria-label="Code" length={4} defaultValue="1234" />);
    rerender(<PinInput aria-label="Code" length={6} defaultValue="1234" />);

    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("names cells through getInputLabel", () => {
    render(
      <PinInput
        aria-label="Kode"
        length={2}
        getInputLabel={(index, length) => `Angka ${index + 1} dari ${length}`}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Angka 2 dari 2" })).toBeInTheDocument();
  });

  it("forwards the ref and extra attributes to the group", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<PinInput ref={ref} aria-label="Code" className="extra" data-testid="root" />);
    expect(ref.current).toBe(screen.getByTestId("root"));
    expect(ref.current).toHaveClass("mild-pin-input", "extra");
  });
});

itHasNoSeriousAxeViolations("PinInput", () => (
  <PinInput aria-label="Verification code" length={4} defaultValue="12" />
));
