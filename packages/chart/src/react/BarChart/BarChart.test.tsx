import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FOUR_SERIES, MONTHS, PHONE_WIDTH_PX } from "../../test-utils/fixtures";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { BarChart, type BarChartProps } from "./BarChart";

const baseProps: BarChartProps = {
  title: "Monthly results",
  categories: MONTHS,
  series: FOUR_SERIES,
};

const chart = (extra: Partial<BarChartProps> = {}) => <BarChart {...baseProps} {...extra} />;

describe("BarChart drawing", () => {
  it("draws one bar per value and skips gaps", () => {
    const { container } = render(chart());
    expect(container.querySelectorAll(".mild-chart__bar")).toHaveLength(19);
  });

  it("draws a zero baseline and gives negative values a bar below it", () => {
    const { container } = render(
      chart({ categories: ["a", "b"], series: [{ name: "Delta", values: [-5, 5] }] }),
    );
    const baseline = Number(container.querySelector(".mild-chart__baseline")?.getAttribute("y1"));
    const [down, up] = [...container.querySelectorAll(".mild-chart__bar")];
    expect(Number(down?.getAttribute("y"))).toBeCloseTo(baseline, 1);
    expect(Number(up?.getAttribute("y")) + Number(up?.getAttribute("height"))).toBeCloseTo(
      baseline,
      1,
    );
  });

  it("styles each series on its own token class and hard-codes no colour", () => {
    const { container } = render(chart());
    expect(container.querySelectorAll(".mild-chart__series")).toHaveLength(4);
    expect(container.querySelectorAll("[style], [fill], [stroke], [color]")).toHaveLength(0);
  });

  it("labels each bar for a pointer user", () => {
    render(chart());
    expect(document.querySelector("title")?.textContent).toBe("Sales, Jan: 12");
  });

  it("forwards the ref to the figure", () => {
    const ref = React.createRef<HTMLElement>();
    render(chart({ ref } as Partial<BarChartProps>));
    expect(ref.current?.tagName).toBe("FIGURE");
  });

  it.each(THEMES)("renders the same markup at phone width in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      const { container } = render(<div style={{ width: PHONE_WIDTH_PX }}>{chart()}</div>);
      expect(container.querySelector("figure")).toMatchSnapshot();
      expect(await seriousAxeViolations(container)).toEqual([]);
    });
  });
});

describe("BarChart data table and states", () => {
  it("opens the table with the keyboard and keeps it accessible", async () => {
    const user = userEvent.setup();
    render(chart());
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("table", { name: "Monthly results" })).toBeVisible();
    expect(screen.getAllByRole("row")).toHaveLength(MONTHS.length + 1);
  });

  it.each(THEMES)(
    "the visible table has no serious axe violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const { container } = render(chart({ defaultTableVisible: true }));
        expect(await seriousAxeViolations(container)).toEqual([]);
      });
    },
  );

  it("shows loading, error and empty in place of the drawing", () => {
    const { rerender, container } = render(chart({ loading: true }));
    expect(screen.getByRole("status")).toHaveTextContent("Loading chart…");
    rerender(chart({ error: true }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(chart({ categories: [], series: [] }));
    expect(screen.getByRole("status")).toHaveTextContent("There is no data to show.");
    expect(container.querySelector("svg")).toBeNull();
  });
});
