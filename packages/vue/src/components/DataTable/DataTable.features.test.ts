import { h } from "vue";
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { DataTableColumn } from "../../types/table";
import { DataTable } from "./index";

interface Person extends Record<string, unknown> {
  id: string;
  name: string;
  age: number;
}

const columns: DataTableColumn[] = [
  { key: "name", header: "Name", sortable: true, minWidth: 80, maxWidth: 200, width: "120px" },
  { key: "age", header: "Age", numeric: true, sortable: true },
];
const people: Person[] = [
  { id: "1", name: "Ada", age: 36 },
  { id: "2", name: "Grace", age: 85 },
];
const manyRows: Person[] = Array.from({ length: 10_000 }, (_, index) => ({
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
    const { container } = render(h(DataTable, { columns, rows: people }));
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
      h(DataTable, {
        columns,
        rows: people,
        sortAnnouncement: (header: string, direction: string) => `${header} urut ${direction}`,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Name urut ascending");
  });
});

describe("DataTable error, empty and loading states", () => {
  it("shows an alert with a retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(h(DataTable, { columns, rows: people, error: true, onRetry }));
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.queryByText("Ada")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("takes custom text and slots", () => {
    const first = render(h(DataTable, { columns, rows: [], error: true, errorMessage: "Gagal" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    first.unmount();
    const second = render(
      h(DataTable, { columns, rows: [], error: true }, { error: () => h("p", "Custom") }),
    );
    expect(screen.getByText("Custom")).toBeInTheDocument();
    second.unmount();
    const third = render(h(DataTable, { columns, rows: [] }, { empty: () => h("p", "Nothing") }));
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    third.unmount();
    render(h(DataTable, { columns, rows: [], loading: true }, { loading: () => h("p", "Wait") }));
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

describe("DataTable column resize (APG window splitter)", () => {
  const handle = () => screen.getByRole("separator", { name: "Resize Name column" });

  it("renders a focusable splitter per resizable column with its range", () => {
    render(h(DataTable, { columns, rows: people, resizable: true }));
    expect(handle()).toHaveAttribute("aria-valuenow", "120");
    expect(handle()).toHaveAttribute("aria-valuemin", "80");
    expect(handle()).toHaveAttribute("aria-valuemax", "200");
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveStyle({ width: "120px" });
  });

  it("is absent by default and for a column with resizable false", () => {
    const first = render(h(DataTable, { columns, rows: people }));
    expect(screen.queryByRole("separator")).toBeNull();
    first.unmount();
    render(
      h(DataTable, {
        columns: [{ ...columns[0], resizable: false }, columns[1]],
        rows: people,
        resizable: true,
      }),
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
  });

  it("keyboard: Arrow, Home and End resize within the range and report the widths", async () => {
    const user = userEvent.setup();
    const { emitted } = render(h(DataTable, { columns, rows: people, resizable: true }));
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
    const events = emitted("update:columnWidths");
    expect(events[events.length - 1]).toEqual([{ name: 200 }]);
  });

  it("mirrors the arrows in rtl and follows controlled widths", async () => {
    const user = userEvent.setup();
    render(
      h(DataTable, {
        columns,
        rows: people,
        resizable: true,
        dir: "rtl",
        columnWidths: { name: 100 },
      }),
    );
    handle().focus();
    await user.keyboard("{ArrowLeft}");
    expect(handle()).toHaveAttribute("aria-valuenow", "100");
  });

  it("drags the other way in rtl", async () => {
    render(h(DataTable, { columns, rows: people, resizable: true, dir: "rtl" }));
    await fireEvent.pointerDown(handle(), { clientX: 100, pointerId: 1 });
    await fireEvent.pointerMove(handle(), { clientX: 60 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
  });

  it("drags with the pointer", async () => {
    render(h(DataTable, { columns, rows: people, resizable: true }));
    await fireEvent.pointerMove(handle(), { clientX: 500 });
    expect(handle()).toHaveAttribute("aria-valuenow", "120");
    await fireEvent.pointerDown(handle(), { clientX: 100, pointerId: 1 });
    await fireEvent.pointerMove(handle(), { clientX: 140 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
    await fireEvent.pointerUp(handle());
    await fireEvent.pointerMove(handle(), { clientX: 900 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
    await fireEvent.pointerDown(handle(), { clientX: 0, pointerId: 1 });
    await fireEvent.pointerCancel(handle());
    await fireEvent.pointerMove(handle(), { clientX: 50 });
    expect(handle()).toHaveAttribute("aria-valuenow", "160");
  });
});

describe("DataTable virtualization", () => {
  const virtual = { columns, rows: manyRows, virtualized: true, height: 440, rowHeight: 44 };

  it("renders only the rows in view and reports the full size", () => {
    render(h(DataTable, { ...virtual, caption: "People" }));
    expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "10001");
    expect(screen.getAllByRole("row").length).toBeLessThan(30);
    expect(screen.getByText("Person 0")).toBeInTheDocument();
    expect(screen.queryByText("Person 5000")).toBeNull();
    expect(screen.getByRole("region", { name: "People" })).toHaveAttribute("tabindex", "0");
  });

  it("moves the window when the region scrolls", async () => {
    render(h(DataTable, virtual));
    const region = screen.getByRole("region");
    region.scrollTop = 44 * 5000;
    await fireEvent.scroll(region);
    expect(screen.getByText("Person 5000")).toBeInTheDocument();
    expect(screen.queryByText("Person 0")).toBeNull();
    expect(screen.getByText("Person 5000").closest("tr")).toHaveAttribute("aria-rowindex", "5002");
  });

  it("scrolls with the keyboard", async () => {
    const user = userEvent.setup();
    render(h(DataTable, virtual));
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
    render(h(DataTable, { ...virtual, selectable: true }));
    await user.click(screen.getAllByRole("checkbox")[1]);
    await user.keyboard("{End}");
    expect(screen.getByRole("region").scrollTop).toBe(0);
  });

  it("renders 10,000 rows in under 200 ms", () => {
    // The fastest of a few renders, so a busy parallel test run does not read as a regression.
    const durations = Array.from({ length: RENDER_SAMPLES }, () => {
      const started = performance.now();
      const { unmount } = render(h(DataTable, virtual));
      const duration = performance.now() - started;
      unmount();
      return duration;
    });
    expect(Math.min(...durations)).toBeLessThan(RENDER_BUDGET_MS);
  });

  it("selects across all rows even though only some are mounted", async () => {
    const user = userEvent.setup();
    const { emitted } = render(h(DataTable, { ...virtual, selectable: true }));
    await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect((emitted("update:selectedKeys")[0] as string[][])[0]).toHaveLength(10_000);
    expect(within(screen.getAllByRole("row")[1]).getByRole("checkbox")).toBeChecked();
  });
});

itHasNoSeriousAxeViolations("DataTable resizable", () =>
  h(DataTable, { columns, rows: people, resizable: true, caption: "People" }),
);
itHasNoSeriousAxeViolations("DataTable virtualized", () =>
  h(DataTable, { columns, rows: manyRows, virtualized: true, caption: "People", height: 300 }),
);
itHasNoSeriousAxeViolations("DataTable error state", () =>
  h(DataTable, { columns, rows: [], error: true, onRetry: () => undefined, caption: "People" }),
);
