"use client";

// packages/react/src/components/TransferList/TransferList.tsx
import * as React from "react";
import { moveIds, selectableIds, splitItems, filterItems } from "@mild-ui/primitives/transfer-list";
import type { TransferListProps } from "../../types";
import { useControllableState } from "../../hooks/useControllableState";
import { renderDataState } from "../../internal/dataState";
import { transferListVariants } from "../../utils";
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "../icons";
import { TransferListPanel } from "./TransferListPanel";

type Direction = "toTarget" | "toSource";

const pluralItems = (count: number): string => (count === 1 ? "item" : "items");

/**
 * Two lists and the buttons that move items between them. Each list is a multi-select listbox
 * (Arrow keys, Home and End to move, Space to pick, Ctrl+A to pick all, Enter to move one item
 * across), with four buttons for moving the picked or all items. The value is the list of ids
 * in the target list. Moves are announced in a polite live region.
 */
export const TransferList = React.forwardRef<HTMLDivElement, TransferListProps>((props, ref) => {
  const {
    items,
    value,
    defaultValue = [],
    onChange,
    sourceTitle = "Available",
    targetTitle = "Selected",
    searchable = false,
    label = "Transfer list",
    getSearchLabel = (title) => `Search ${title}`,
    getMoveLabel = (title) => `Move selected to ${title}`,
    getMoveAllLabel = (title) => `Move all to ${title}`,
    getMovedText = (count, title) => `${count} ${pluralItems(count)} moved to ${title}`,
    getCountText = (picked, total) => `${picked} of ${total} selected`,
    disabled = false,
    size = "md",
    emptyMessage = "No items",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    emptyState,
    className,
    ...rest
  } = props;
  const [targetIds, setTargetIds] = useControllableState(value, defaultValue, onChange);
  const [picked, setPicked] = React.useState<Record<Direction, string[]>>({
    toTarget: [],
    toSource: [],
  });
  const [queries, setQueries] = React.useState<Record<Direction, string>>({
    toTarget: "",
    toSource: "",
  });
  const [announcement, setAnnouncement] = React.useState("");
  const { source, target } = splitItems(items, targetIds);
  const lists = { toTarget: source, toSource: target };
  const titles = { toTarget: targetTitle, toSource: sourceTitle };

  const move = (direction: Direction, ids: string[]): void => {
    const next = moveIds(items, targetIds, ids, direction);
    const moved = Math.abs(next.length - targetIds.length);
    setTargetIds(next);
    setPicked({ ...picked, [direction]: [] });
    setAnnouncement(getMovedText(moved, titles[direction]));
  };

  const livePicked = (direction: Direction): string[] =>
    picked[direction].filter((id) => lists[direction].some((item) => item.id === id));
  const visibleIds = (direction: Direction): string[] =>
    selectableIds(filterItems(lists[direction], queries[direction]));

  const state = renderDataState({
    block: "mild-transfer-list",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    empty: items.length === 0,
    emptyMessage,
    emptyState,
  });

  const panel = (direction: Direction, title: string) => (
    <TransferListPanel
      title={title}
      items={lists[direction]}
      picked={livePicked(direction)}
      onPickedChange={(ids) => setPicked({ ...picked, [direction]: ids })}
      onMove={(id) => move(direction, [id])}
      query={queries[direction]}
      onQueryChange={(query) => setQueries({ ...queries, [direction]: query })}
      searchable={searchable}
      searchLabel={getSearchLabel(title)}
      countText={getCountText(livePicked(direction).length, lists[direction].length)}
      disabled={disabled}
    />
  );

  const button = (direction: Direction, all: boolean, icon: React.ReactNode) => {
    const ids = all ? visibleIds(direction) : livePicked(direction);
    const title = titles[direction];
    return (
      <button
        type="button"
        className="mild-transfer-list__move"
        aria-label={all ? getMoveAllLabel(title) : getMoveLabel(title)}
        disabled={disabled || ids.length === 0}
        onClick={() => move(direction, ids)}
      >
        {icon}
      </button>
    );
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      aria-busy={loading || undefined}
      className={transferListVariants({ size, className })}
      {...rest}
    >
      {state ?? (
        <>
          {panel("toTarget", sourceTitle)}
          <div className="mild-transfer-list__actions">
            {button("toTarget", true, <ChevronsRightIcon />)}
            {button("toTarget", false, <ChevronRightIcon />)}
            {button("toSource", false, <ChevronLeftIcon />)}
            {button("toSource", true, <ChevronsLeftIcon />)}
          </div>
          {panel("toSource", targetTitle)}
          <span aria-live="polite" className="mild-transfer-list__status">
            {announcement}
          </span>
        </>
      )}
    </div>
  );
});
TransferList.displayName = "TransferList";
