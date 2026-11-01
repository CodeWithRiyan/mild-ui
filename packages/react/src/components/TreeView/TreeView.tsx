"use client";

// packages/react/src/components/TreeView/TreeView.tsx
import * as React from "react";
import type { TreeViewProps } from "../../types";
import { renderDataState } from "../../internal/dataState";
import { useTreeView } from "../../internal/useTreeView";
import { treeViewVariants } from "../../utils";
import { ChevronRightIcon } from "../icons";

/**
 * Hierarchical list that follows the WAI-ARIA tree pattern: one tab stop, Arrow keys to move,
 * open and close parents (Right and Left), Home and End, `*` to open the siblings, typing to
 * jump to a label, Enter or Space to select. Rows are a flat list carrying `aria-level`,
 * `aria-posinset` and `aria-setsize`, so a tree of ten thousand rows can set `virtualized` to
 * render only the rows in view and still announce "row 5000 of 10000".
 */
export const TreeView = React.forwardRef<HTMLDivElement, TreeViewProps>((props, ref) => {
  const {
    nodes,
    label,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    selectionMode = "single",
    virtualized = false,
    height = 320,
    rowHeight = 32,
    overscan: _overscan,
    size = "md",
    renderNode,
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
    style,
    ...rest
  } = props;
  const tree = useTreeView(props);
  const state = renderDataState({
    block: "mild-tree-view",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    empty: nodes.length === 0,
    emptyMessage,
    emptyState,
  });
  const rootStyle = virtualized
    ? ({ ...style, "--mild-tree-view-row": `${rowHeight}px` } as React.CSSProperties)
    : style;

  return (
    <div
      ref={ref}
      aria-busy={loading || undefined}
      className={treeViewVariants({ size, virtualized, className })}
      style={rootStyle}
      {...rest}
    >
      {state ?? (
        <div
          ref={tree.treeRef}
          role="tree"
          aria-label={label ?? ariaLabel}
          aria-labelledby={labelledBy}
          aria-multiselectable={selectionMode === "multiple" || undefined}
          className="mild-tree-view__tree"
          style={virtualized ? { height } : undefined}
          tabIndex={tree.treeTabStop ? 0 : -1}
          onKeyDown={tree.onKeyDown}
          onFocus={tree.onTreeFocus}
          onScroll={virtualized ? tree.onScroll : undefined}
        >
          <div
            style={
              virtualized
                ? { paddingTop: tree.windowed.before, paddingBottom: tree.windowed.after }
                : undefined
            }
          >
            {tree.shown.map((row, offset) => {
              const index = tree.windowed.start + offset;
              const rowStyle = { "--mild-tree-level": row.level } as React.CSSProperties;
              return (
                // The tree owns the key handling; each row is a focusable treeitem.
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <div
                  key={row.id}
                  role="treeitem"
                  data-id={row.id}
                  className="mild-tree-view__item"
                  style={rowStyle}
                  tabIndex={index === tree.tabStop ? 0 : -1}
                  aria-level={row.level}
                  aria-posinset={row.posInSet}
                  aria-setsize={row.setSize}
                  aria-expanded={row.hasChildren ? row.expanded : undefined}
                  aria-selected={row.disabled ? undefined : tree.selected.includes(row.id)}
                  aria-disabled={row.disabled || undefined}
                  onClick={() => tree.onRowClick(row)}
                  onFocus={() => tree.onRowFocus(row)}
                >
                  <span
                    aria-hidden="true"
                    className="mild-tree-view__toggle"
                    onClick={
                      row.hasChildren ? (event) => tree.onToggleClick(row, event) : undefined
                    }
                  >
                    {row.hasChildren && <ChevronRightIcon />}
                  </span>
                  <span className="mild-tree-view__label">
                    {renderNode ? renderNode(row.node) : row.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
TreeView.displayName = "TreeView";
