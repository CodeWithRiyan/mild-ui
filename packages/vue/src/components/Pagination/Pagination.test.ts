import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { paginationCases } from "@mild-ui/test-cases/pagination";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Pagination } from "./index";

runComponentCases(paginationCases, (c) => h(Pagination, caseProps(c)));

const current = () => screen.getByRole("button", { current: "page" });

describe("Pagination (page mode)", () => {
  it("goes to a page, previous and next, and reports each change", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { emitted } = render(h(Pagination, { pageCount: 10, onChange }));
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(current()).toHaveTextContent("2");
    await user.click(screen.getByRole("button", { name: "Page 4" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(current()).toHaveTextContent("3");
    expect(emitted("update:modelValue")).toEqual([[2], [4], [3]]);
  });

  it("does not report the page that is already current", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(Pagination, { pageCount: 5, defaultPage: 2, onChange }));
    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("follows a controlled page", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(h(Pagination, { pageCount: 5, modelValue: 2, onChange }));
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenCalledWith(3);
    expect(current()).toHaveTextContent("2");
    await rerender({ modelValue: 4 });
    expect(current()).toHaveTextContent("4");
  });

  it("clamps an out-of-range page and disables the ends", () => {
    render(h(Pagination, { pageCount: 4, modelValue: 99 }));
    expect(current()).toHaveTextContent("4");
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("keyboard: Tab moves through the buttons and Enter and Space activate", async () => {
    const user = userEvent.setup();
    render(h(Pagination, { pageCount: 5, defaultPage: 2 }));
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
      h(Pagination, {
        pageCount: 5,
        getPageLabel: (page: number) => `Halaman ${page}`,
        getStatusText: (page: number, count: number) => `${page}/${count}`,
        nextLabel: "Berikutnya",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("2/5");
    expect(screen.getByRole("button", { name: "Halaman 2" })).toBeInTheDocument();
  });

  it("disables everything when disabled or loading", async () => {
    const { rerender } = render(h(Pagination, { pageCount: 5, disabled: true }));
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    await rerender({ disabled: false, loading: true });
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});

describe("Pagination (cursor mode)", () => {
  it("emits previous and next and honours hasPrevious and hasNext", async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const { rerender } = render(
      h(Pagination, { mode: "cursor", hasPrevious: true, hasNext: true, onPrevious, onNext }),
    );
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await rerender({ hasPrevious: false, hasNext: false });
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});

itHasNoSeriousAxeViolations("Pagination", () => h(Pagination, { pageCount: 20, defaultPage: 10 }));
itHasNoSeriousAxeViolations("Pagination cursor", () =>
  h(Pagination, { mode: "cursor", hasNext: true, label: "Results" }),
);
