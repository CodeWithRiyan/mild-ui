import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Rating } from "./Rating";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

describe("Rating (driven by @mild-ui/primitives/radio-group)", () => {
  it("rates on click and reports the value", () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="Rating" onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("radio", { name: "4 stars" }));

    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("radio", { name: "4 stars" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "2 stars" })).toHaveAttribute("data-filled");
  });

  it("follows the controlled value", () => {
    const { rerender } = render(<Rating aria-label="Rating" value={2} onValueChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("radio", { name: "5 stars" }));
    expect(screen.getByRole("radio", { name: "2 stars" })).toBeChecked();

    rerender(<Rating aria-label="Rating" value={5} onValueChange={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "5 stars" })).toBeChecked();
  });

  it("ignores clicks on a disabled rating", () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="Rating" disabled onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("radio", { name: "3 stars" }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("names stars and the read-only value through the label callbacks", () => {
    const { rerender } = render(
      <Rating aria-label="Nilai" count={2} getItemLabel={(value) => `bintang ${value}`} />,
    );
    expect(screen.getByRole("radio", { name: "bintang 2" })).toBeInTheDocument();

    rerender(<Rating readOnly value={2} count={2} getValueLabel={(value) => `nilai ${value}`} />);
    expect(screen.getByRole("img", { name: "nilai 2" })).toBeInTheDocument();
  });

  it("clamps a value beyond the star count", () => {
    render(<Rating aria-label="Rating" count={3} value={9} />);
    expect(screen.getByRole("radio", { name: "3 stars" })).toBeChecked();
  });

  it("forwards the ref and extra attributes", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Rating ref={ref} aria-label="Rating" className="extra" data-testid="root" />);
    expect(ref.current).toBe(screen.getByTestId("root"));
    expect(ref.current).toHaveClass("mild-rating", "extra");
  });
});

itHasNoSeriousAxeViolations("Rating", () => <Rating aria-label="Rating" defaultValue={3} />);
itHasNoSeriousAxeViolations("Rating (read only)", () => <Rating readOnly defaultValue={3} />);
