import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { FOUR_SERIES, MONTHS, PHONE_WIDTH_PX } from "../../test-utils/fixtures";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { BarChart } from "./BarChart";

const baseProps = { title: "Monthly results", categories: MONTHS, series: FOUR_SERIES };

const mountChart = (props: Record<string, unknown> = {}) =>
  mount(BarChart, { attachTo: document.body, props: { ...baseProps, ...props } });

describe("BarChart drawing", () => {
  it("draws one bar per value and skips gaps", () => {
    const wrapper = mountChart();
    expect(wrapper.findAll(".mild-chart__bar")).toHaveLength(19);
    wrapper.unmount();
  });

  it("draws a zero baseline and gives negative values a bar below it", () => {
    const wrapper = mountChart({
      categories: ["a", "b"],
      series: [{ name: "Delta", values: [-5, 5] }],
    });
    const baseline = Number(wrapper.find(".mild-chart__baseline").attributes("y1"));
    const [down, up] = wrapper.findAll(".mild-chart__bar");
    expect(Number(down?.attributes("y"))).toBeCloseTo(baseline, 1);
    expect(Number(up?.attributes("y")) + Number(up?.attributes("height"))).toBeCloseTo(baseline, 1);
    wrapper.unmount();
  });

  it("styles each series on its own token class and hard-codes no colour", () => {
    const wrapper = mountChart();
    expect(wrapper.findAll(".mild-chart__series")).toHaveLength(4);
    expect(wrapper.element.querySelectorAll("[style], [fill], [stroke], [color]")).toHaveLength(0);
    wrapper.unmount();
  });

  it("labels each bar for a pointer user", () => {
    const wrapper = mountChart();
    expect(wrapper.find("title").text()).toBe("Sales, Jan: 12");
    wrapper.unmount();
  });

  it.each(THEMES)("has no serious axe violation at phone width in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      const host = document.createElement("div");
      host.style.width = `${PHONE_WIDTH_PX}px`;
      document.body.append(host);
      const wrapper = mount(BarChart, { attachTo: host, props: baseProps });
      expect(wrapper.element.outerHTML).toMatchSnapshot();
      expect(await seriousAxeViolations(host)).toEqual([]);
      wrapper.unmount();
      host.remove();
    });
  });
});

describe("BarChart data table and states", () => {
  it("opens the table with the keyboard and keeps it accessible", async () => {
    const user = userEvent.setup();
    const wrapper = mountChart();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("table", { name: "Monthly results" })).toBeVisible();
    expect(screen.getAllByRole("row")).toHaveLength(MONTHS.length + 1);
    wrapper.unmount();
  });

  it.each(THEMES)(
    "the visible table has no serious axe violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const wrapper = mountChart({ defaultTableVisible: true });
        expect(await seriousAxeViolations(wrapper.element)).toEqual([]);
        wrapper.unmount();
      });
    },
  );

  it("shows loading, error and empty in place of the drawing", async () => {
    const wrapper = mountChart({ loading: true });
    expect(wrapper.find("[role=status]").text()).toBe("Loading chart…");
    await wrapper.setProps({ loading: false, error: true });
    expect(wrapper.find("[role=alert]").exists()).toBe(true);
    await wrapper.setProps({ error: false, categories: [], series: [] });
    expect(wrapper.find("[role=status]").text()).toBe("There is no data to show.");
    expect(wrapper.find("svg").exists()).toBe(false);
    wrapper.unmount();
  });
});
