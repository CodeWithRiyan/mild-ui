import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

describe("Tabs compound aliases", () => {
  it("points each alias at its flat export", () => {
    expect(Tabs.List).toBe(TabsList);
    expect(Tabs.Trigger).toBe(TabsTrigger);
    expect(Tabs.Panel).toBe(TabsContent);
  });

  it("renders a working tab set through the dotted names", () => {
    render(
      <Tabs defaultValue="one">
        <Tabs.List aria-label="Sections">
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="one">First panel</Tabs.Panel>
        <Tabs.Panel value="two">Second panel</Tabs.Panel>
      </Tabs>,
    );
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
  });

  it("throws a clear error when a part is used outside Tabs", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Tabs.Trigger value="x">X</Tabs.Trigger>)).toThrow(
      "<TabsTrigger> must be rendered inside <Tabs>.",
    );
    error.mockRestore();
  });

  it("keeps the root's display name and ref forwarding", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Tabs ref={ref} defaultValue="a" />);
    expect(Tabs.displayName).toBe("Tabs");
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
