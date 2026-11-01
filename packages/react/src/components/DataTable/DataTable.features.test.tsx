import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

interface Person {
  id: string;
  name: string;
  age: number;
}

const columns = [
  { key: "name", header: "Name", sortable: true, minWidth: 80, maxWidth: 200, width: "120px" },
  { key: "age", header: "Age", numeric: true, sortable: true },
];
const people: Person[] = [
  { id: "1", name: "Ada", age: 36 },
  { id: "2", name: "Grace", age: 85 },
];
const manyRows = Array.from({ length: 10_000 }, (_, index) => ({
  id: String(index),
  name: `Person ${index}`,
  age: index % 90,
}));
const RENDER_SAMPLES = 3;
const RENDER_BUDGET_MS = 200;

// jsdom has no PointerEvent, so coordinates would be dropped from pointer events.
if (typeof window.PointerEvent === "undefined") {
  class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  Object.defineProperty(window, "PointerEvent", { value: PointerEventPolyfill });
}

describe("DataTable sort announcement", () => {
  it("announces each sort change in a polite live region", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={columns} rows={people} />);
    const live = container.querySelector("[aria-live]");
    expect(live).toHaveTextContent("");
    await user.click(screen.getByRole("button", { name: "Age" }));
    expect(live).toHaveTextContent("Sorted by Age, ascending");
    await user.click(screen.getByRole("button", { name: "Age" }));
    expect(live).toHaveTextContent("Sorted by Age, descending");
  });

  it("uses a custom announcement", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataTable
        columns={columns}
        rows={people}
        sortAnnouncement={(header, direction) => `${header} urut ${direction}`}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Name urut ascending");
  });
});

describe("DataTable error state", () => {
  it("shows an alert with a retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<DataTable columns={columns} rows={people} error onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.queryByText("Ada")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("takes custom text, labels and a replacement", () => {
    const { rerender } = render(
      <DataTable
        columns={columns}
        rows={[]}
        error
        errorMessage="Gagal"
        onRetry={vi.fn()}
        retryLabel="Ulangi"
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal");
    expect(screen.getByRole("button", { name: "Ulangi" })).toBeInTheDocument();
    rerender(<DataTable columns={columns} rows={[]} error errorState={<p>Custom</p>} />);
    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders custom empty and loading states", () => {
    const { rerender } = render(
      <DataTable columns={columns} rows={[]} emptyState={<p>Nothing</p>} />,
    );
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    rerender(<DataTable columns={columns} rows={[]} loading loadingState={<p>Wait</p>} />);
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

describe("DataTable column resize (APG window splitter)", () => {
  const handle = () => screen.getByRole("separator", { name: "Resize Name column" });

  it("renders a focusable splitter per resizable column with its range", () => {
    render(<DataTable columns={columns} rows={people} resizable />);
    expect(handle()).toHaveAttribute("aria-valuenow", "120");
    expect(handle()).toHaveAttribute("aria-valuemin", "80");
    expect(handle()).toHaveAttribute("aria-valuemax", "200");
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveStyle({ width: "120px" });
  });

  it("is absent by default and for a column with resizable false", () => {
    const { rerender } = render(<DataTable columns={columns} rows={people} />);
    expect(screen.queryByRole("separator")).toBeNull();
    rerender(
      <DataTable
        columns={[{ ...columns[0], resizable: false }, columns[1]]}
        rows={people}
        resizable
      />,
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
  });

  it("keyboard: Arrow, Home and End resize within the range and report the widths", async () => {
    const user = userEvent.setup();
    const onColumnWidthsChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={people}
        resizable
        onColumnWidthsChange={onColumnWidthsChange}
      />,
    );
    handle().focus();
    await user.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "136");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(handle()).toHaveAttribute("aria-valuenow", "104");
    await user.keyboard("{Home}");
    expect(handle()).toHaveAttribute("aria-valuenow", "80");
    await user.keyboard("{End}");
    expect(handle()).toHaveAttribute("aria-valuenow", "200");
    await user.keyboard("{x}");
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 200 });
  });

  it("mirrors the arrows in rtl and follows controlled widths", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        rows={people}
        resizable
        dir="rtl"
        columnWidths={{ name: 100 }}
      />,
    );
    handle().focus();
    await user.keyboard("{ArrowLeft}");
    expect(handle()).toHaveAttribute("aria-valuenow", "100");
  });

  it("drags with the pointer", () => {
    render(<DataTable columns={columns} rows={people} resizable />);
    fireEvent.pointerMove(handle(), { clientX: 500 });
    expect(handle()).toHaveAttribute("aria-valuenow", "120");
    fireEvent.pointerDown(handle(), { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(handle(), { clientX: 140 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
    fireEvent.pointerUp(handle());
    fireEvent.pointerMove(handle(), { clientX: 900 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
    fireEvent.pointerDown(handle(), { clientX: 0, pointerId: 1 });
    fireEvent.pointerCancel(handle());
    fireEvent.pointerMove(handle(), { clientX: 50 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
  });
});

describe("DataTable virtualization", () => {
  const rowCount = () => screen.getAllByRole("row").length;

  it("renders only the rows in view and reports the full size", () => {
    render(
      <DataTable
        columns={columns}
        rows={manyRows}
        virtualized
        height={440}
        rowHeight={44}
        caption="People"
      />,
    );
    expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "10001");
    expect(rowCount()).toBeLessThan(30);
    expect(screen.getByText("Person 0")).toBeInTheDocument();
    expect(screen.queryByText("Person 5000")).toBeNull();
    expect(screen.getByRole("region", { name: "People" })).toHaveAttribute("tabindex", "0");
  });

  it("moves the window when the region scrolls", () => {
    render(<DataTable columns={columns} rows={manyRows} virtualized height={440} rowHeight={44} />);
    const region = screen.getByRole("region");
    region.scrollTop = 44 * 5000;
    fireEvent.scroll(region);
    expect(screen.getByText("Person 5000")).toBeInTheDocument();
    expect(screen.queryByText("Person 0")).toBeNull();
    const row = screen.getByText("Person 5000").closest("tr");
    expect(row).toHaveAttribute("aria-rowindex", "5002");
  });

  it("scrolls with the keyboard", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} rows={manyRows} virtualized height={440} rowHeight={44} />);
    const region = screen.getByRole("region");
    region.focus();
    await user.keyboard("{PageDown}");
    expect(region.scrollTop).toBe(440);
    await user.keyboard("{End}");
    expect(screen.getByText("Person 9999")).toBeInTheDocument();
    await user.keyboard("{Home}");
    expect(screen.getByText("Person 0")).toBeInTheDocument();
    await user.keyboard("a");
    expect(region.scrollTop).toBe(0);
  });

  it("does not hijack keys typed inside a cell", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} rows={manyRows} virtualized selectable height={440} />);
    await user.click(screen.getAllByRole("checkbox")[1]);
    await user.keyboard("{End}");
    expect(screen.getByRole("region").scrollTop).toBe(0);
  });

  it("renders 10,000 rows in under 200 ms", () => {
    // The fastest of a few renders, so a busy parallel test run does not read as a regression.
    const durations = Array.from({ length: RENDER_SAMPLES }, () => {
      const started = performance.now();
      const { unmount } = render(
        <DataTable columns={columns} rows={manyRows} virtualized height={440} />,
      );
      const duration = performance.now() - started;
      unmount();
      return duration;
    });
    expect(Math.min(...durations)).toBeLessThan(RENDER_BUDGET_MS);
  });

  it("selects across all rows even though only some are mounted", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={manyRows}
        virtualized
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onSelectionChange.mock.calls[0][0]).toHaveLength(10_000);
    expect(within(screen.getAllByRole("row")[1]).getByRole("checkbox")).toBeChecked();
  });
});

itHasNoSeriousAxeViolations("DataTable resizable has no axe violations", () => (
  <DataTable columns={columns} rows={people} resizable caption="People" />
));
itHasNoSeriousAxeViolations("DataTable virtualized has no axe violations", () => (
  <DataTable columns={columns} rows={manyRows} virtualized caption="People" height={300} />
));
itHasNoSeriousAxeViolations("DataTable error state has no axe violations", () => (
  <DataTable columns={columns} rows={[]} error onRetry={() => undefined} caption="People" />
));
