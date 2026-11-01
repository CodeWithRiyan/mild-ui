// packages/vue/src/internal/useTreeView.ts
// State and handlers of TreeView: open and selected rows, the roving tab stop, keyboard actions
// and the window of a virtualized tree. The component only renders what this returns.
import { computed, nextTick, onUpdated, ref } from "vue";
import { computeVirtualWindow, offsetToReveal } from "@mild-ui/primitives/virtual-list";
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
import { useControllableState } from "../composables/useControllableState";
import type { TreeViewNode, TreeViewProps } from "../types/tree-view";

type Row = FlatTreeRow<TreeViewNode>;

export interface TreeViewEmit {
  (e: "update:expanded", expanded: string[]): void;
  (e: "update:selected", selected: string[]): void;
}

const ROW_SELECTOR = '[role="treeitem"]';

function rowIdOf(target: EventTarget | null): string | null {
  return (target as Element).closest(ROW_SELECTOR)?.getAttribute("data-id") ?? null;
}

/** Props after `withDefaults`: the ones below always have a value. */
type ResolvedProps = TreeViewProps &
  Required<
    Pick<
      TreeViewProps,
      | "defaultExpanded"
      | "defaultSelected"
      | "selectionMode"
      | "virtualized"
      | "height"
      | "rowHeight"
      | "overscan"
    >
  >;

export function useTreeView(props: ResolvedProps, emit: TreeViewEmit) {
  const expanded = useControllableState<string[]>(
    () => props.expanded,
    props.defaultExpanded,
    (next) => emit("update:expanded", next),
  );
  const selected = useControllableState<string[]>(
    () => props.selected,
    props.defaultSelected,
    (next) => emit("update:selected", next),
  );
  const rows = computed(() => flattenTree(props.nodes, expanded.state.value));
  const focusedId = ref<string | null>(null);
  const scrollOffset = ref(0);
  const treeRef = ref<HTMLElement | null>(null);
  const typeahead = createTypeahead();
  let pendingFocus: string | null = null;

  const tabStop = computed(() => {
    const found = rows.value.findIndex((row) => row.id === focusedId.value);
    return found === -1
      ? Math.max(
          0,
          rows.value.findIndex((row) => !row.disabled),
        )
      : found;
  });
  const view = computed(() => ({
    count: rows.value.length,
    itemSize: props.rowHeight,
    viewportSize: props.height,
    scrollOffset: scrollOffset.value,
  }));
  const windowed = computed(() =>
    props.virtualized
      ? computeVirtualWindow({ ...view.value, overscan: props.overscan })
      : { start: 0, end: rows.value.length, before: 0, after: 0, total: 0 },
  );
  const shown = computed(() => rows.value.slice(windowed.value.start, windowed.value.end));
  const treeTabStop = computed(
    () =>
      !!props.virtualized &&
      !(tabStop.value >= windowed.value.start && tabStop.value < windowed.value.end),
  );

  function focusPending(): void {
    if (pendingFocus === null) return;
    const root = treeRef.value;
    const options = root ? Array.from(root.querySelectorAll<HTMLElement>(ROW_SELECTOR)) : [];
    const target = options.find((option) => option.getAttribute("data-id") === pendingFocus);
    if (!target) return;
    pendingFocus = null;
    target.focus();
  }
  // A row scrolled into a virtualized window exists only after the render that follows.
  onUpdated(focusPending);

  function focusRow(row: Row): void {
    focusedId.value = row.id;
    pendingFocus = row.id;
    if (props.virtualized && treeRef.value) {
      const offset = offsetToReveal(rows.value.indexOf(row), view.value);
      treeRef.value.scrollTop = offset;
      scrollOffset.value = offset;
    }
    focusPending();
    void nextTick(focusPending);
  }

  function run(action: TreeAction): void {
    const change = applyTreeAction(action, rows.value, {
      expanded: expanded.state.value,
      selected: selected.state.value,
      multiple: props.selectionMode === "multiple",
    });
    if (action.type === "select") selected.set(change.selected);
    else if (action.type !== "focus") expanded.set(change.expanded);
    if (change.focusId !== null)
      focusRow(rows.value.find((row) => row.id === change.focusId) as Row);
  }

  function onKeydown(event: KeyboardEvent): void {
    const index = rows.value.findIndex((row) => row.id === rowIdOf(event.target));
    if (index === -1) return;
    if (isTypeaheadKey(event)) {
      const match = findTypeaheadMatch(rows.value, index, typeahead.push(event.key));
      if (match !== -1) focusRow(rows.value[match]);
      return;
    }
    const action = treeKeyAction(event.key, rows.value, index);
    if (!action) return;
    event.preventDefault();
    run(action);
  }

  function onRowClick(row: Row): void {
    if (row.disabled) return;
    focusedId.value = row.id;
    run({ type: "select", id: row.id });
  }

  function onToggleClick(row: Row, event: MouseEvent): void {
    event.stopPropagation();
    if (row.disabled) return;
    run({ type: row.expanded ? "collapse" : "expand", id: row.id });
  }

  // `focus` does not bubble, so this only runs when the tree itself takes focus.
  function onTreeFocus(): void {
    focusRow(rows.value[tabStop.value]);
  }

  return {
    shown,
    windowed,
    selected: selected.state,
    treeRef,
    tabStop,
    treeTabStop,
    onKeydown,
    onRowClick,
    onToggleClick,
    onTreeFocus,
    onRowFocus: (row: Row) => {
      focusedId.value = row.id;
    },
    onScroll: (event: Event) => {
      scrollOffset.value = (event.currentTarget as HTMLElement).scrollTop;
    },
  };
}
