"use client";

// packages/react/src/components/Pagination/Pagination.tsx
import * as React from "react";
import { clampPage, describePage, getPaginationItems } from "@mild-ui/primitives/pagination";
import type { PaginationProps } from "../../types";
import { paginationVariants } from "../../utils";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

const DEFAULT_PAGE = 1;

interface StepProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function Step({ label, disabled, onClick, children }: StepProps) {
  return (
    <li>
      <button
        type="button"
        className="mild-pagination__item mild-pagination__item--step"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
    </li>
  );
}

/**
 * Page navigation. `mode="page"` (default) shows numbered buttons with ellipses and marks the
 * current one with `aria-current="page"`; `mode="cursor"` shows only previous and next, for APIs
 * that page by cursor. It is a `nav` landmark, so name it with `label` when a page has several.
 * The current page can be controlled (`page`) or left to the component.
 */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>((props, ref) => {
  const {
    mode = "page",
    size = "md",
    disabled = false,
    loading = false,
    label = "Pagination",
    previousLabel = "Previous page",
    nextLabel = "Next page",
    page: pageProp,
    defaultPage = DEFAULT_PAGE,
    pageCount = 1,
    onPageChange,
    siblings,
    boundaries,
    getPageLabel = (page) => `Page ${page}`,
    getStatusText = describePage,
    hasPrevious = false,
    hasNext = false,
    onPrevious,
    onNext,
    className,
    ...rest
  } = props;

  const [internalPage, setInternalPage] = React.useState(defaultPage);
  const page = clampPage(pageProp ?? internalPage, pageCount);
  const inert = disabled || loading;
  const cursor = mode === "cursor";

  const goTo = (next: number) => {
    const target = clampPage(next, pageCount);
    if (target === page) return;
    if (pageProp === undefined) setInternalPage(target);
    onPageChange?.(target);
  };

  return (
    <nav
      ref={ref}
      aria-label={label}
      aria-busy={loading || undefined}
      className={paginationVariants({ size, className })}
      {...rest}
    >
      <ul className="mild-pagination__list">
        <Step
          label={previousLabel}
          disabled={inert || (cursor ? !hasPrevious : page <= 1)}
          onClick={() => (cursor ? onPrevious?.() : goTo(page - 1))}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Step>
        {!cursor &&
          getPaginationItems({ page, pageCount, siblings, boundaries }).map((item) =>
            item.type === "ellipsis" ? (
              <li key={item.key} aria-hidden="true" className="mild-pagination__ellipsis">
                …
              </li>
            ) : (
              <li key={item.page}>
                <button
                  type="button"
                  className="mild-pagination__item"
                  aria-label={getPageLabel(item.page)}
                  aria-current={item.current ? "page" : undefined}
                  disabled={inert}
                  onClick={() => goTo(item.page)}
                >
                  {item.page}
                </button>
              </li>
            ),
          )}
        <Step
          label={nextLabel}
          disabled={inert || (cursor ? !hasNext : page >= pageCount)}
          onClick={() => (cursor ? onNext?.() : goTo(page + 1))}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Step>
      </ul>
      {!cursor && (
        <span aria-live="polite" className="mild-pagination__status">
          {getStatusText(page, pageCount)}
        </span>
      )}
    </nav>
  );
});
Pagination.displayName = "Pagination";
