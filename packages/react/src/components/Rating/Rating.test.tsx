import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Rating } from "./Rating";

const star = (name: string) => screen.getByRole("radio", { name });

describe("Rating", () => {
  it("a click checks a star and fills the ones before it", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<Rating onValueChange={onValueChange} name="score" />);
    await user.click(star("4 stars"));
    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(star("4 stars")).toHaveAttribute("aria-checked", "true");
    expect(star("3 stars")).toHaveAttribute("data-filled");
    expect(star("5 stars")).not.toHaveAttribute("data-filled");
    expect(document.querySelector("input[name=score]")).toHaveValue("4");
  });

  it("hovering previews the stars up to the pointer", () => {
    render(<Rating defaultValue={1} />);
    fireEvent.mouseEnter(star("3 stars"));
    expect(star("3 stars")).toHaveAttribute("data-filled");
    expect(star("2 stars")).toHaveAttribute("data-highlighted");
    fireEvent.mouseLeave(screen.getByRole("radiogroup"));
    expect(star("3 stars")).not.toHaveAttribute("data-filled");
  });

  it("arrows change the value", async () => {
    const user = userEvent.setup();
    render(<Rating defaultValue={2} />);
    act(() => star("2 stars").focus());
    await user.keyboard("{ArrowRight}");
    expect(star("3 stars")).toHaveAttribute("aria-checked", "true");
    expect(star("3 stars")).toHaveFocus();
  });

  it("is controlled by `value`", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Rating value={2} onValueChange={onValueChange} />);
    await user.click(star("5 stars"));
    expect(onValueChange).toHaveBeenCalledWith(5);
    expect(star("2 stars")).toHaveAttribute("aria-checked", "true");
    rerender(<Rating value={5} onValueChange={onValueChange} />);
    expect(star("5 stars")).toHaveAttribute("aria-checked", "true");
  });

  it("read-only: an image named by its value, with no control in it", () => {
    render(<Rating value={4} max={10} readOnly size="lg" />);
    const image = screen.getByRole("img", { name: "Rated 4 out of 10" });
    expect(image).toHaveClass("mild-rating--readonly", "mild-rating--lg");
    expect(image.querySelectorAll("[data-filled]")).toHaveLength(4);
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("disabled stars do nothing; star names can be changed", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Rating disabled onValueChange={onValueChange} getStarLabel={(value) => `${value} / 5`} />,
    );
    await user.click(star("3 / 5"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
  });
});
