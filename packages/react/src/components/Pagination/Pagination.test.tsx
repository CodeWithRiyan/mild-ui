import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./Pagination";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const current = () => screen.getByRole("button", { current: "page" });

describe("Pagination (page mode)", () => {
  it("forwards its ref to the nav and passes attributes through", () => {
    const ref = React.createRef<HTMLElement>();
    render(<Pagination ref={ref} pageCount={3} data-testid="pager" className="extra" />);
    expect(ref.current).toBe(screen.getByTestId("pager"));
    expect(ref.current).toHaveClass("extra");
  });

  it("goes to a page, previous and next, and reports each change", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={10} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(current()).toHaveTextContent("2");
    await user.click(screen.getByRole("button", { name: "Page 4" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(current()).toHaveTextContent("3");
    expect(onPageChange).toHaveBeenCalledTimes(3);
  });

  it("does not report the page that is already current", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} defaultPage={2} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("follows a controlled page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} page={2} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(current()).toHaveTextContent("2");
  });

  it("clamps an out-of-range page and disables the ends", () => {
    render(<Pagination pageCount={4} page={99} />);
    expect(current()).toHaveTextContent("4");
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("keyboard: Tab moves through the buttons and Enter and Space activate", async () => {
    const user = userEvent.setup();
    render(<Pagination pageCount={5} defaultPage={2} />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("announces the page and uses custom labels", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Pagination
        pageCount={5}
        getPageLabel={(page) => `Halaman ${page}`}
        getStatusText={(page, count) => `${page}/${count}`}
        nextLabel="Berikutnya"
      />,
    );
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("2/5");
    expect(screen.getByRole("button", { name: "Halaman 2" })).toBeInTheDocument();
  });

  it("disables everything when disabled or loading", () => {
    const { rerender } = render(<Pagination pageCount={5} disabled />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    rerender(<Pagination pageCount={5} loading />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});

describe("Pagination (cursor mode)", () => {
  it("calls onPrevious and onNext and honours hasPrevious and hasNext", async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const { rerender } = render(
      <Pagination mode="cursor" hasPrevious hasNext onPrevious={onPrevious} onNext={onNext} />,
    );
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    rerender(<Pagination mode="cursor" hasPrevious={false} hasNext={false} />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});

itHasNoSeriousAxeViolations("Pagination", () => <Pagination pageCount={20} defaultPage={10} />);
itHasNoSeriousAxeViolations("Pagination cursor", () => (
  <Pagination mode="cursor" hasNext label="Results" />
));
