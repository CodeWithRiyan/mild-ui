import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PopoverPanel from "./PopoverPanel.vue";

describe("PopoverPanel", () => {
  it("still dismisses on Escape when there is no trigger to anchor to", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(() =>
      h(
        PopoverPanel,
        {
          id: "p",
          size: "md",
          placement: "bottom",
          offset: 8,
          closeOnEscape: true,
          closeOnOutsidePress: true,
          getTrigger: () => null,
          onClose,
        },
        () => h("p", "Body"),
      ),
    );
    await nextTick();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByText("Body")).toBeInTheDocument();
  });
});
