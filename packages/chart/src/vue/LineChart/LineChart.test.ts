import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { FOUR_SERIES, MONTHS, PHONE_WIDTH_PX } from "../../test-utils/fixtures";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { LineChart } from "./LineChart";

const baseProps = { title: "Monthly results", categories: MONTHS, series: FOUR_SERIES };

const mountChart = (props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) =>
  mount(LineChart, { attachTo: document.body, props: { ...baseProps, ...props }, attrs });

describe("LineChart drawing", () => {
  it("draws one line per run of values and a marker for each value", () => {
    const wrapper = mountChart();
    // The Costs series has a gap, so it is drawn as two runs.
    expect(wrapper.findAll(".mild-chart__line")).toHaveLength(5);
    expect(wrapper.findAll(".mild-chart__marker")).toHaveLength(19);
    wrapper.unmount();
  });

  it("styles each of the four series on its own token class and hard-codes no colour", () => {
    const wrapper = mountChart();
    for (const index of [1, 2, 3, 4]) {
      expect(wrapper.find(`.mild-chart__series--${index}.mild-chart__series`).exists()).toBe(true);
    }
    expect(wrapper.find(".mild-chart__series--5").exists()).toBe(false);
    expect(wrapper.element.querySelectorAll("[style], [fill], [stroke], [color]")).toHaveLength(0);
    wrapper.unmount();
  });

  it("names each marker for a pointer user", () => {
    const wrapper = mountChart();
    expect(wrapper.find("title").text()).toBe("Sales, Jan: 12");
    wrapper.unmount();
  });

  it("redraws when the data changes", async () => {
    const wrapper = mountChart();
    await wrapper.setProps({ series: [{ name: "Only", values: [1, 2, 3, 4, 5] }] });
    expect(wrapper.findAll(".mild-chart__line")).toHaveLength(1);
    expect(wrapper.find(".mild-chart__legend-item").text()).toBe("Only");
    wrapper.unmount();
  });

  it("is a figure and passes extra attributes to it", () => {
    const wrapper = mountChart({}, { "data-testid": "chart" });
    expect(wrapper.element.tagName).toBe("FIGURE");
    expect(wrapper.attributes("data-testid")).toBe("chart");
    wrapper.unmount();
  });

  it.each(THEMES)("has no serious axe violation at phone width in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      const host = document.createElement("div");
      host.style.width = `${PHONE_WIDTH_PX}px`;
      document.body.append(host);
      const wrapper = mount(LineChart, { attachTo: host, props: baseProps });
      expect(wrapper.element.outerHTML).toMatchSnapshot();
      expect(await seriousAxeViolations(host)).toEqual([]);
      wrapper.unmount();
      host.remove();
    });
  });
});

describe("LineChart data table keyboard flow", () => {
  it("opens and closes the table from the keyboard with Enter and Space", async () => {
    const user = userEvent.setup();
    const wrapper = mountChart();
    await user.tab();
    expect(screen.getByRole("button", { name: "Show data table" })).toHaveFocus();
    await user.keyboard("{Enter}");
    const hide = screen.getByRole("button", { name: "Hide data table" });
    expect(hide).toHaveAttribute("aria-expanded", "true");
    expect(hide).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Show data table" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    wrapper.unmount();
  });

  it("makes the open table reachable with Tab", async () => {
    const user = userEvent.setup();
    const wrapper = mountChart({ defaultTableVisible: true });
    await user.tab();
    await user.tab();
    expect(screen.getByRole("region", { name: "Chart data" })).toHaveFocus();
    wrapper.unmount();
  });

  it("emits update:tableVisible and leaves a controlled table alone", async () => {
    const user = userEvent.setup();
    const wrapper = mountChart({ tableVisible: false });
    await user.click(screen.getByRole("button", { name: "Show data table" }));
    expect(wrapper.emitted("update:tableVisible")).toEqual([[true]]);
    expect(screen.getByRole("button", { name: "Show data table" })).toBeInTheDocument();
    wrapper.unmount();
  });

  it("uses custom button labels", () => {
    const wrapper = mountChart({ showTableLabel: "Tampilkan tabel" });
    expect(screen.getByRole("button", { name: "Tampilkan tabel" })).toBeInTheDocument();
    wrapper.unmount();
  });

  it.each(THEMES)(
    "the visible table has no serious axe violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const wrapper = mountChart({ defaultTableVisible: true });
        expect(await seriousAxeViolations(wrapper.element)).toEqual([]);
        expect(screen.getByRole("table", { name: "Monthly results" })).toBeVisible();
        wrapper.unmount();
      });
    },
  );
});

describe("LineChart states", () => {
  it("shows custom loading, error and empty content in place of the drawing", async () => {
    const wrapper = mountChart({ loading: true, loadingMessage: "Wait" });
    expect(wrapper.find("[role=status]").text()).toBe("Wait");
    expect(wrapper.find("svg").exists()).toBe(false);
    expect(wrapper.attributes("aria-busy")).toBe("true");
    await wrapper.setProps({ loading: false, error: true, errorMessage: "Boom" });
    expect(wrapper.find("[role=alert]").text()).toBe("Boom");
    await wrapper.setProps({ error: false, series: [{ name: "x", values: [null] }] });
    expect(wrapper.find("[role=status]").text()).toBe("There is no data to show.");
    wrapper.unmount();
  });

  it("lets an error win over loading", () => {
    const wrapper = mountChart({ loading: true, error: true });
    expect(wrapper.find("[role=alert]").exists()).toBe(true);
    wrapper.unmount();
  });

  it("has no serious axe violation in any state", async () => {
    for (const props of [{ loading: true }, { error: true }, { categories: [], series: [] }]) {
      const wrapper = mountChart(props);
      expect(await seriousAxeViolations(wrapper.element)).toEqual([]);
      wrapper.unmount();
    }
  });
});
