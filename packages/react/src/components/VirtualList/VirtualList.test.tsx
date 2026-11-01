import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { VirtualList } from "./VirtualList";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const items = Array.from({ length: 10_000 }, (_, index) => `Row ${index}`);
const renderRow = (item: string) => item;
const HEIGHT = 200;
const ITEM = 40;
const RENDER_SAMPLES = 3;
const RENDER_BUDGET_MS = 200;

const list = () => screen.getByLabelText("Rows");
const mounted = () => screen.getAllByRole("listitem");

describe("VirtualList", () => {
  it("mounts a small window of 10,000 items quickly", () => {
    // The fastest of a few renders, so a busy parallel test run does not read as a regression.
    const durations = Array.from({ length: RENDER_SAMPLES }, () => {
      const started = performance.now();
      const { unmount } = render(
        <VirtualList
          aria-label="Rows"
          items={items}
          renderItem={renderRow}
          height={HEIGHT}
          itemHeight={ITEM}
        />,
      );
      const duration = performance.now() - started;
      unmount();
      return duration;
    });
    expect(Math.min(...durations)).toBeLessThan(RENDER_BUDGET_MS);
    render(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        height={HEIGHT}
        itemHeight={ITEM}
      />,
    );
    expect(mounted().length).toBeLessThan(20);
    expect(mounted()[0]).toHaveAttribute("aria-setsize", "10000");
  });

  it("moves the window with the scroll position and keeps item positions", () => {
    const onScroll = vi.fn();
    render(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        height={HEIGHT}
        itemHeight={ITEM}
        onScroll={onScroll}
      />,
    );
    list().scrollTop = ITEM * 3000;
    fireEvent.scroll(list());
    expect(screen.getByText("Row 3000")).toHaveAttribute("aria-posinset", "3001");
    expect(screen.queryByText("Row 0")).toBeNull();
    expect(onScroll).toHaveBeenCalledTimes(1);
  });

  it("keyboard: Arrow, PageUp/PageDown, Home and End scroll the region", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        height={HEIGHT}
        itemHeight={ITEM}
        onKeyDown={onKeyDown}
      />,
    );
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
    expect(onKeyDown).toHaveBeenCalled();
    expect(list().scrollTop).toBe(0);
  });

  it("ignores keys typed inside an item", async () => {
    const user = userEvent.setup();
    render(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={() => <input aria-label="cell" />}
        height={HEIGHT}
        itemHeight={ITEM}
      />,
    );
    await user.click(screen.getAllByLabelText("cell")[0]);
    await user.keyboard("{End}");
    expect(list().scrollTop).toBe(0);
  });

  it("uses itemKey and forwards the ref", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <VirtualList
        ref={ref}
        aria-label="Rows"
        items={items.slice(0, 3)}
        renderItem={renderRow}
        itemKey={(item) => item}
      />,
    );
    expect(ref.current).toBe(list());
    expect(mounted()).toHaveLength(3);
  });

  it("shows the empty, loading and error states", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(
      <VirtualList
        aria-label="Rows"
        items={[]}
        renderItem={renderRow}
        emptyState={<p>Custom empty</p>}
      />,
    );
    expect(screen.getByText("Custom empty")).toBeInTheDocument();
    rerender(<VirtualList aria-label="Rows" items={[]} renderItem={renderRow} />);
    expect(screen.getByText("No items")).toBeInTheDocument();
    rerender(<VirtualList aria-label="Rows" items={items} renderItem={renderRow} loading />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        loading
        loadingState={<p>Wait</p>}
      />,
    );
    expect(screen.getByText("Wait")).toBeInTheDocument();
    rerender(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        error
        onRetry={onRetry}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    rerender(
      <VirtualList
        aria-label="Rows"
        items={items}
        renderItem={renderRow}
        error
        errorState={<p>Boom</p>}
      />,
    );
    expect(screen.getByText("Boom")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("VirtualList", () => (
  <VirtualList aria-label="Rows" items={items} renderItem={renderRow} />
));
itHasNoSeriousAxeViolations("VirtualList error", () => (
  <VirtualList aria-label="Rows" items={items} renderItem={renderRow} error />
));
