import { h } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { virtualListCases } from "@mild-ui/test-cases/virtual-list";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { VirtualList, type VirtualListProps } from "./index";

runComponentCases(virtualListCases, (c) => h(VirtualList, caseProps<VirtualListProps>(c)));

const items = Array.from({ length: 10_000 }, (_, index) => `Row ${index}`);
const HEIGHT = 200;
const ITEM = 40;
const RENDER_SAMPLES = 3;
const RENDER_BUDGET_MS = 200;
const base = { "aria-label": "Rows", items, height: HEIGHT, itemHeight: ITEM };

const list = () => screen.getByLabelText("Rows");
const mounted = () => screen.getAllByRole("listitem");

describe("VirtualList", () => {
  it("mounts a small window of 10,000 items quickly", () => {
    // The fastest of a few renders, so a busy parallel test run does not read as a regression.
    const durations = Array.from({ length: RENDER_SAMPLES }, () => {
      const started = performance.now();
      const { unmount } = render(h(VirtualList, base));
      const duration = performance.now() - started;
      unmount();
      return duration;
    });
    expect(Math.min(...durations)).toBeLessThan(RENDER_BUDGET_MS);
    render(h(VirtualList, base));
    expect(mounted().length).toBeLessThan(20);
    expect(mounted()[0]).toHaveAttribute("aria-setsize", "10000");
  });

  it("moves the window with the scroll position and keeps item positions", async () => {
    render(h(VirtualList, base));
    list().scrollTop = ITEM * 3000;
    await fireEvent.scroll(list());
    expect(screen.getByText("Row 3000")).toHaveAttribute("aria-posinset", "3001");
    expect(screen.queryByText("Row 0")).toBeNull();
  });

  it("keyboard: Arrow, PageUp/PageDown, Home and End scroll the region", async () => {
    const user = userEvent.setup();
    render(h(VirtualList, base));
    await user.tab();
    expect(list()).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(list().scrollTop).toBe(ITEM);
    await user.keyboard("{PageDown}");
    expect(list().scrollTop).toBe(ITEM + HEIGHT);
    await user.keyboard("{ArrowUp}{PageUp}");
    expect(list().scrollTop).toBe(0);
    await user.keyboard("{End}");
    expect(screen.getByText("Row 9999")).toBeInTheDocument();
    await user.keyboard("{Home}");
    expect(screen.getByText("Row 0")).toBeInTheDocument();
    await user.keyboard("q");
    expect(list().scrollTop).toBe(0);
  });

  it("ignores keys typed inside an item and renders the item slot", async () => {
    const user = userEvent.setup();
    render(h(VirtualList, base, { item: () => h("input", { "aria-label": "cell" }) }));
    await user.click(screen.getAllByLabelText("cell")[0]);
    await user.keyboard("{End}");
    expect(list().scrollTop).toBe(0);
  });

  it("uses itemKey", () => {
    render(
      h(VirtualList, {
        ...base,
        items: items.slice(0, 3),
        itemKey: (item: unknown) => String(item),
      }),
    );
    expect(mounted()).toHaveLength(3);
  });

  it("shows the empty, loading and error states, with slots to replace them", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const view = render(h(VirtualList, { ...base, items: [] }, { empty: () => "Custom empty" }));
    expect(screen.getByText("Custom empty")).toBeInTheDocument();
    await view.rerender({ items: [], loading: true });
    expect(screen.getByRole("status")).toBeInTheDocument();
    await view.rerender({ items, loading: false, error: true, onRetry });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  });

  it("shows no retry button when there is no retry handler", () => {
    render(h(VirtualList, { ...base, error: true }));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("slots replace loading and error", () => {
    const loading = render(
      h(VirtualList, { ...base, loading: true }, { loading: () => h("p", "Wait") }),
    );
    expect(screen.getByText("Wait")).toBeInTheDocument();
    loading.unmount();
    render(h(VirtualList, { ...base, error: true }, { error: () => h("p", "Boom") }));
    expect(screen.getByText("Boom")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("VirtualList", () => h(VirtualList, base));
itHasNoSeriousAxeViolations("VirtualList error", () => h(VirtualList, { ...base, error: true }));
