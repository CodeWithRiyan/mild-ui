import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Rating } from "./index";
import { ratingCases } from "@mild-ui/test-cases/rating";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(ratingCases, rendererFor(ratingCases));

const star = (name: string) => screen.getByRole("radio", { name });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("Rating", () => {
  it("a click checks a star and fills the ones before it", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(h(Rating, { "onUpdate:modelValue": onUpdate, name: "score" }));
    await settle();
    await user.click(star("4 stars"));
    await settle();
    expect(onUpdate).toHaveBeenCalledWith(4);
    expect(star("4 stars")).toHaveAttribute("aria-checked", "true");
    expect(star("3 stars")).toHaveAttribute("data-filled");
    expect(star("5 stars")).not.toHaveAttribute("data-filled");
    expect(document.querySelector("input[name=score]")).toHaveValue("4");
  });

  it("hovering previews the stars up to the pointer", async () => {
    render(h(Rating, { defaultValue: 1 }));
    await settle();
    await fireEvent.mouseEnter(star("3 stars"));
    expect(star("3 stars")).toHaveAttribute("data-filled");
    expect(star("2 stars")).toHaveAttribute("data-highlighted");
    await fireEvent.mouseLeave(screen.getByRole("radiogroup"));
    expect(star("3 stars")).not.toHaveAttribute("data-filled");
  });

  it("follows v-model", async () => {
    const value = ref(2);
    const user = userEvent.setup();
    render(defineComponent({ setup: () => () => h(Rating, { modelValue: value.value }) }));
    await settle();
    await user.click(star("5 stars"));
    await settle();
    expect(star("2 stars")).toHaveAttribute("aria-checked", "true");
    value.value = 5;
    await settle();
    expect(star("5 stars")).toHaveAttribute("aria-checked", "true");
  });

  it("read-only: an image named by its value, with no control in it", async () => {
    render(h(Rating, { modelValue: 4, max: 10, readOnly: true, size: "lg" }));
    await settle();
    const image = screen.getByRole("img", { name: "Rated 4 out of 10" });
    expect(image).toHaveClass("mild-rating--readonly", "mild-rating--lg");
    expect(image.querySelectorAll("[data-filled]")).toHaveLength(4);
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("disabled stars do nothing; star names can be changed", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(
      h(Rating, {
        disabled: true,
        "onUpdate:modelValue": onUpdate,
        getStarLabel: (value: number) => `${value} / 5`,
      }),
    );
    await settle();
    await user.click(star("3 / 5"));
    expect(onUpdate).not.toHaveBeenCalled();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
  });
});
