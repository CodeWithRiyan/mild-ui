"use client";

// packages/react/src/components/VirtualList/VirtualList.tsx
import * as React from "react";
import {
  DEFAULT_OVERSCAN,
  computeVirtualWindow,
  keyScrollOffset,
} from "@mild-ui/primitives/virtual-list";
import type { VirtualListProps } from "../../types";
import { Spinner } from "../Spinner";
import { virtualListVariants } from "../../utils";

const DEFAULT_ITEM_HEIGHT = 40;
const DEFAULT_HEIGHT = 320;

/**
 * Long list that renders only the items in view, between two spacers that keep the scrollbar
 * honest. Items have a fixed `itemHeight`. The list is a keyboard-reachable scrolling region:
 * Arrow, PageUp/PageDown, Home and End scroll it. Each item carries `aria-posinset` and
 * `aria-setsize`, so assistive tech still reports "item 5000 of 10000". Empty, loading and error
 * states replace the list.
 */
function VirtualListInner<Item>(
  props: VirtualListProps<Item>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const {
    items,
    renderItem,
    itemKey,
    itemHeight = DEFAULT_ITEM_HEIGHT,
    height = DEFAULT_HEIGHT,
    overscan = DEFAULT_OVERSCAN,
    loading = false,
    loadingMessage = "Loading...",
    error = false,
    errorMessage = "Something went wrong",
    retryLabel = "Try again",
    onRetry,
    emptyMessage = "No items",
    emptyState,
    loadingState,
    errorState,
    className,
    style,
    onScroll,
    onKeyDown,
    ...rest
  } = props;
  const [scrollOffset, setScrollOffset] = React.useState(0);
  const view = { count: items.length, itemSize: itemHeight, viewportSize: height, scrollOffset };
  const window = computeVirtualWindow({ ...view, overscan });

  const status = loading
    ? (loadingState ?? <Spinner size="sm" label={loadingMessage} />)
    : error
      ? (errorState ?? (
          <div role="alert" className="mild-virtual-list__message">
            <span>{errorMessage}</span>
            {onRetry && (
              <button type="button" className="mild-virtual-list__retry" onClick={onRetry}>
                {retryLabel}
              </button>
            )}
          </div>
        ))
      : items.length === 0
        ? (emptyState ?? <p className="mild-virtual-list__message">{emptyMessage}</p>)
        : null;

  return (
    // A focusable scrolling region that handles scroll keys, like a native scrollable.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={ref}
      className={virtualListVariants({ className })}
      style={{ ...style, height }}
      // The scrolling region must be reachable by keyboard (WCAG 2.1.1).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-busy={loading || undefined}
      onScroll={(event) => {
        setScrollOffset(event.currentTarget.scrollTop);
        onScroll?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.target !== event.currentTarget) return;
        const next = keyScrollOffset(event.key, view);
        if (next === null) return;
        event.preventDefault();
        event.currentTarget.scrollTop = next;
        setScrollOffset(next);
      }}
      {...rest}
    >
      {status ?? (
        // Safari drops list semantics from a list with `list-style: none` unless the role is explicit.
        // eslint-disable-next-line jsx-a11y/no-redundant-roles
        <ul
          role="list"
          className="mild-virtual-list__list"
          style={{ paddingTop: window.before, paddingBottom: window.after }}
        >
          {items.slice(window.start, window.end).map((item, offset) => {
            const index = window.start + offset;
            return (
              <li
                key={itemKey ? itemKey(item, index) : index}
                className="mild-virtual-list__item"
                style={{ height: itemHeight }}
                aria-posinset={index + 1}
                aria-setsize={items.length}
              >
                {renderItem(item, index)}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export const VirtualList = React.forwardRef(VirtualListInner) as <Item>(
  props: VirtualListProps<Item> & { ref?: React.Ref<HTMLDivElement> },
) => React.ReactElement;
(VirtualList as unknown as { displayName: string }).displayName = "VirtualList";
