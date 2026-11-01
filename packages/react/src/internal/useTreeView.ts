// packages/react/src/internal/useTreeView.ts
// State and handlers of TreeView: open and selected rows, the roving tab stop, keyboard actions
// and the window of a virtualized tree. The component only renders what this returns.
import * as React from "react";
import {
  DEFAULT_OVERSCAN,
  computeVirtualWindow,
  offsetToReveal,
} from "@mild-ui/primitives/virtual-list";
import {
  applyTreeAction,
  createTypeahead,
  findTypeaheadMatch,
  flattenTree,
  isTypeaheadKey,
  treeKeyAction,
  type FlatTreeRow,
  type TreeAction,
} from "@mild-ui/primitives/tree";
import type { TreeViewNode, TreeViewProps } from "../types";
import { useControllableState } from "../hooks/useControllableState";

type Row = FlatTreeRow<TreeViewNode>;

const DEFAULT_HEIGHT = 320;
const DEFAULT_ROW_HEIGHT = 32;
const ROW_SELECTOR = '[role="treeitem"]';

function rowIdOf(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  return target.closest(ROW_SELECTOR)?.getAttribute("data-id") ?? null;
}

export function useTreeView(props: TreeViewProps) {
  const { nodes, selectionMode = "single", virtualized = false } = props;
  const { height = DEFAULT_HEIGHT, rowHeight = DEFAULT_ROW_HEIGHT } = props;
  const [expanded, setExpanded] = useControllableState(
    props.expanded,
    props.defaultExpanded ?? [],
    props.onExpandedChange,
  );
  const [selected, setSelected] = useControllableState(
    props.selected,
    props.defaultSelected ?? [],
    props.onSelectedChange,
  );
  const rows = React.useMemo(() => flattenTree(nodes, expanded), [nodes, expanded]);
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const [scrollOffset, setScrollOffset] = React.useState(0);
  const treeRef = React.useRef<HTMLDivElement>(null);
  const pendingFocus = React.useRef<string | null>(null);
  const typeahead = React.useMemo(() => createTypeahead(), []);

  const found = rows.findIndex((row) => row.id === focusedId);
  const tabStop =
    found === -1
      ? Math.max(
          0,
          rows.findIndex((row) => !row.disabled),
        )
      : found;
  const view = { count: rows.length, itemSize: rowHeight, viewportSize: height, scrollOffset };
  const windowed = virtualized
    ? computeVirtualWindow({ ...view, overscan: props.overscan ?? DEFAULT_OVERSCAN })
    : { start: 0, end: rows.length, before: 0, after: 0, total: 0 };
  const tabStopRendered = tabStop >= windowed.start && tabStop < windowed.end;

  const focusPending = (): void => {
    const id = pendingFocus.current;
    if (id === null) return;
    const element = Array.from(treeRef.current?.querySelectorAll<HTMLElement>(ROW_SELECTOR) ?? []);
    const target = element.find((candidate) => candidate.getAttribute("data-id") === id);
    if (!target) return;
    pendingFocus.current = null;
    target.focus();
  };
  // A row scrolled into a virtualized window exists only after the render that follows.
  React.useEffect(focusPending);

  const focusRow = (row: Row | undefined): void => {
    if (!row) return;
    setFocusedId(row.id);
    pendingFocus.current = row.id;
    if (virtualized && treeRef.current) {
      const offset = offsetToReveal(rows.indexOf(row), view);
      treeRef.current.scrollTop = offset;
      setScrollOffset(offset);
    }
    focusPending();
  };

  const run = (action: TreeAction): void => {
    const change = applyTreeAction(action, rows, {
      expanded,
      selected,
      multiple: selectionMode === "multiple",
    });
    if (action.type === "select") setSelected(change.selected);
    else if (action.type !== "focus") setExpanded(change.expanded);
    if (change.focusId !== null) focusRow(rows.find((row) => row.id === change.focusId));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
    const index = rows.findIndex((row) => row.id === rowIdOf(event.target));
    if (index === -1) return;
    if (isTypeaheadKey(event)) {
      const match = findTypeaheadMatch(rows, index, typeahead.push(event.key));
      if (match !== -1) focusRow(rows[match]);
      return;
    }
    const action = treeKeyAction(event.key, rows, index);
    if (!action) return;
    event.preventDefault();
    run(action);
  };

  const onRowClick = (row: Row): void => {
    if (row.disabled) return;
    setFocusedId(row.id);
    run({ type: "select", id: row.id });
  };

  const onToggleClick = (row: Row, event: React.MouseEvent): void => {
    event.stopPropagation();
    if (row.disabled) return;
    run({ type: row.expanded ? "collapse" : "expand", id: row.id });
  };

  const onTreeFocus = (event: React.FocusEvent<HTMLElement>): void => {
    if (event.target === event.currentTarget) focusRow(rows[tabStop]);
  };

  return {
    rows,
    shown: rows.slice(windowed.start, windowed.end),
    windowed,
    selected,
    treeRef,
    tabStop,
    treeTabStop: virtualized && !tabStopRendered,
    onKeyDown,
    onRowClick,
    onToggleClick,
    onRowFocus: (row: Row) => setFocusedId(row.id),
    onTreeFocus,
    onScroll: (event: React.UIEvent<HTMLElement>) => setScrollOffset(event.currentTarget.scrollTop),
  };
}
