import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FOUR_SERIES, MONTHS, PHONE_WIDTH_PX } from "../../test-utils/fixtures";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { LineChart, type LineChartProps } from "./LineChart";

const baseProps: LineChartProps = {
  title: "Monthly results",
  categories: MONTHS,
  series: FOUR_SERIES,
};

const chart = (extra: Partial<LineChartProps> = {}) => <LineChart {...baseProps} {...extra} />;

describe("LineChart drawing", () => {
  it("draws one line per run of values and a marker for each value", () => {
    const { container } = render(chart());
    // The Costs series has a gap, so it is drawn as two runs.
    expect(container.querySelectorAll(".mild-chart__line")).toHaveLength(5);
    expect(container.querySelectorAll(".mild-chart__marker")).toHaveLength(19);
  });

  it("styles each of the four series on its own token class", () => {
    const { container } = render(chart());
    for (const index of [1, 2, 3, 4]) {
      expect(
        container.querySelector(`.mild-chart__series--${index}.mild-chart__series`),
      ).not.toBeNull();
    }
    expect(container.querySelector(".mild-chart__series--5")).toBeNull();
  });

  it("never hard-codes a colour: every colour comes from the stylesheet tokens", () => {
    const { container } = render(chart());
    const painted = container.querySelectorAll("[style], [fill], [stroke], [color]");
    expect(painted).toHaveLength(0);
  });

  it("names each marker for a pointer user", () => {
    render(chart());
    expect(document.querySelector("title")?.textContent).toBe("Sales, Jan: 12");
  });

  it("redraws when the data changes", () => {
    const { container, rerender } = render(chart());
    rerender(chart({ series: [{ name: "Only", values: [1, 2, 3, 4, 5] }] }));
    expect(container.querySelectorAll(".mild-chart__line")).toHaveLength(1);
    expect(screen.getByText("Only", { selector: ".mild-chart__legend-item" })).toBeInTheDocument();
  });

  it("forwards the ref to the figure and spreads extra attributes", () => {
    const ref = React.createRef<HTMLElement>();
    render(chart({ ref, "data-testid": "chart" } as Partial<LineChartProps>));
    expect(ref.current).toBe(screen.getByTestId("chart"));
    expect(ref.current?.tagName).toBe("FIGURE");
  });

  it.each(THEMES)("renders the same markup at phone width in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      const { container } = render(
        <div style={{ width: PHONE_WIDTH_PX }}>{chart({ locale: "en-US" })}</div>,
      );
      expect(container.querySelector("figure")).toMatchSnapshot();
      expect(await seriousAxeViolations(container)).toEqual([]);
    });
  });
});

describe("LineChart data table keyboard flow", () => {
  it("opens and closes the table from the keyboard with Enter and Space", async () => {
    const user = userEvent.setup();
    render(chart());
    const toggle = screen.getByRole("button", { name: "Show data table" });
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard("{Enter}");
    const hide = screen.getByRole("button", { name: "Hide data table" });
    expect(hide).toHaveAttribute("aria-expanded", "true");
    expect(hide).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Show data table" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("makes the open table reachable with Tab", async () => {
    const user = userEvent.setup();
    render(chart({ defaultTableVisible: true }));
    await user.tab();
    await user.tab();
    expect(screen.getByRole("region", { name: "Chart data" })).toHaveFocus();
  });

  it("reports the wish to toggle and leaves a controlled table alone", async () => {
    const user = userEvent.setup();
    const onTableVisibleChange = vi.fn();
    render(chart({ tableVisible: false, onTableVisibleChange }));
    await user.click(screen.getByRole("button", { name: "Show data table" }));
    expect(onTableVisibleChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Show data table" })).toBeInTheDocument();
  });

  it("uses custom button labels", () => {
    render(chart({ showTableLabel: "Tampilkan tabel" }));
    expect(screen.getByRole("button", { name: "Tampilkan tabel" })).toBeInTheDocument();
  });

  it.each(THEMES)(
    "the visible table has no serious axe violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const { container } = render(chart({ defaultTableVisible: true }));
        expect(await seriousAxeViolations(container)).toEqual([]);
        expect(screen.getByRole("table", { name: "Monthly results" })).toBeVisible();
      });
    },
  );
});

describe("LineChart states", () => {
  it("shows custom loading, error and empty content in place of the drawing", () => {
    const { rerender, container } = render(chart({ loading: true, loadingMessage: "Wait" }));
    expect(screen.getByRole("status")).toHaveTextContent("Wait");
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("figure")).toHaveAttribute("aria-busy", "true");
    rerender(chart({ error: true, errorMessage: "Boom" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Boom");
    rerender(chart({ series: [{ name: "x", values: [null, null, null, null, null] }] }));
    expect(screen.getByRole("status")).toHaveTextContent("There is no data to show.");
  });

  it("lets an error win over loading", () => {
    render(chart({ loading: true, error: true }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("has no serious axe violation in any state", async () => {
    for (const extra of [{ loading: true }, { error: true }, { categories: [], series: [] }]) {
      const { container, unmount } = render(chart(extra));
      expect(await seriousAxeViolations(container)).toEqual([]);
      unmount();
    }
  });
});
