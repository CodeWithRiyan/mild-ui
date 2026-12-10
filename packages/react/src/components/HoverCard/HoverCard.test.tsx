import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger, type HoverCardProps } from "./HoverCard";

function Example(props: HoverCardProps & { arrow?: boolean }) {
  const { arrow, ...rest } = props;
  return (
    <HoverCard {...rest}>
      <HoverCardTrigger>
        <a href="/people/ada">@ada</a>
      </HoverCardTrigger>
      <HoverCardContent arrow={arrow} className="profile">
        Ada Lovelace
      </HoverCardContent>
    </HoverCard>
  );
}

const link = () => screen.getByRole("link", { name: "@ada" });
const card = () => document.querySelector<HTMLElement>(".mild-hover-card")!;
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("HoverCard", () => {
  it("renders the card hidden, in the body, and adds nothing to the link", () => {
    render(<Example />);
    expect(card()).toHaveAttribute("hidden");
    expect(card()).toHaveAttribute("data-state", "closed");
    expect(card()).toHaveClass("mild-hover-card", "profile");
    expect(card().parentElement).toBe(document.body);
    expect(link().getAttributeNames().sort()).toEqual(["href"]);
  });

  it("opens 700ms after the pointer enters and closes 300ms after it leaves", () => {
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    fireEvent.mouseEnter(link());
    wait(699);
    expect(card()).toHaveAttribute("hidden");
    wait(1);
    expect(card()).toBeVisible();
    expect(card()).toHaveAttribute("data-state", "open");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    fireEvent.mouseLeave(link());
    fireEvent.mouseEnter(card());
    wait(1000);
    expect(card()).toBeVisible();
    fireEvent.mouseLeave(card());
    wait(300);
    expect(card()).toHaveAttribute("hidden");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("opens at once on focus, closes on Escape and on blur", () => {
    render(<Example openDelay={100} closeDelay={50} />);
    act(() => link().focus());
    expect(card()).toBeVisible();
    fireEvent.keyDown(link(), { key: "Escape" });
    expect(card()).toHaveAttribute("hidden");
    expect(link()).toHaveFocus();
    act(() => link().blur());
    act(() => link().focus());
    expect(card()).toBeVisible();
    act(() => link().blur());
    expect(card()).toHaveAttribute("hidden");
  });

  it("is controlled by `open`, and draws an arrow", () => {
    const { rerender } = render(<Example open arrow placement="right" />);
    expect(card()).toBeVisible();
    expect(card().querySelector(".mild-hover-card__arrow")).toHaveAttribute("aria-hidden", "true");
    rerender(<Example open={false} arrow placement="right" />);
    expect(card()).toHaveAttribute("hidden");
  });

  it("throws a helpful error when a part is used outside a hover card", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <HoverCardTrigger>
          <a href="/">x</a>
        </HoverCardTrigger>,
      ),
    ).toThrow("<HoverCardTrigger> must be rendered inside");
    error.mockRestore();
  });
});
