import { h } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { ratingCases } from "@mild-ui/test-cases/rating";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Rating } from "./index";

runComponentCases(ratingCases, (c) => h(Rating, caseProps(c)));

describe("Rating (driven by @mild-ui/primitives/radio-group)", () => {
  it("rates on click and reports the value", async () => {
    const onChange = vi.fn();
    const { emitted } = render(h(Rating, { "aria-label": "Rating", onChange }));

    await fireEvent.click(screen.getByRole("radio", { name: "4 stars" }));

    expect(onChange).toHaveBeenCalledWith(4);
    expect(emitted("update:modelValue")).toEqual([[4]]);
    expect(screen.getByRole("radio", { name: "4 stars" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "2 stars" })).toHaveAttribute("data-filled");
  });

  it("follows the controlled value", async () => {
    const { rerender } = render(h(Rating, { "aria-label": "Rating", modelValue: 2 }));
    await fireEvent.click(screen.getByRole("radio", { name: "5 stars" }));
    expect(screen.getByRole("radio", { name: "2 stars" })).toBeChecked();

    await rerender({ modelValue: 5 });
    expect(screen.getByRole("radio", { name: "5 stars" })).toBeChecked();
  });

  it("ignores clicks on a disabled rating", async () => {
    const onChange = vi.fn();
    render(h(Rating, { "aria-label": "Rating", disabled: true, onChange }));

    await fireEvent.click(screen.getByRole("radio", { name: "3 stars" }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("names stars through getItemLabel", () => {
    render(
      h(Rating, {
        "aria-label": "Nilai",
        count: 2,
        getItemLabel: (value: number) => `bintang ${value}`,
      }),
    );
    expect(screen.getByRole("radio", { name: "bintang 2" })).toBeInTheDocument();
  });

  it("names a read-only rating through getValueLabel", () => {
    render(
      h(Rating, {
        readOnly: true,
        modelValue: 2,
        count: 2,
        getValueLabel: (value: number) => `nilai ${value}`,
      }),
    );
    expect(screen.getByRole("img", { name: "nilai 2" })).toBeInTheDocument();
  });

  it("clamps a value beyond the star count", () => {
    render(h(Rating, { "aria-label": "Rating", count: 3, modelValue: 9 }));
    expect(screen.getByRole("radio", { name: "3 stars" })).toBeChecked();
  });

  it("puts class and other attributes on the group", () => {
    render(h(Rating, { "aria-label": "Rating", class: "extra", "data-testid": "root" }));
    expect(screen.getByTestId("root")).toHaveClass("mild-rating", "extra");
  });
});

itHasNoSeriousAxeViolations("Rating", () => h(Rating, { "aria-label": "Rating", defaultValue: 3 }));
itHasNoSeriousAxeViolations("Rating (read only)", () =>
  h(Rating, { readOnly: true, defaultValue: 3 }),
);
