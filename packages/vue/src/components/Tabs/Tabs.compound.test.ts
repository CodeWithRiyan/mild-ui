import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./index";

describe("Tabs compound aliases", () => {
  it("points each alias at its flat export", () => {
    expect(Tabs.List).toBe(TabsList);
    expect(Tabs.Trigger).toBe(TabsTrigger);
    expect(Tabs.Panel).toBe(TabsContent);
  });

  it("renders a working tab set through the dotted names", async () => {
    render(
      asComponent(() =>
        h(Tabs, { defaultValue: "one" }, () => [
          h(Tabs.List, { "aria-label": "Sections" }, () => [
            h(Tabs.Trigger, { value: "one" }, () => "One"),
            h(Tabs.Trigger, { value: "two" }, () => "Two"),
          ]),
          h(Tabs.Panel, { value: "one" }, () => "First panel"),
          h(Tabs.Panel, { value: "two" }, () => "Second panel"),
        ]),
      ),
    );
    await nextTick();
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
  });

  it("throws a clear error when a part is used outside Tabs", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(Tabs.Trigger, { value: "x" }, () => "X"))).toThrow(
      "<TabsTrigger> must be rendered inside <Tabs>.",
    );
    warn.mockRestore();
  });
});
