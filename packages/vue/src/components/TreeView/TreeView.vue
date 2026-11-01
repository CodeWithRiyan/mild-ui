<!-- packages/vue/src/components/TreeView/TreeView.vue -->
<script setup lang="ts">
import { computed, useAttrs } from "vue";
import DataState from "../../internal/DataState.vue";
import { useTreeView } from "../../internal/useTreeView";
import { treeViewVariants } from "../../utils/data-interaction";
import { ChevronRightIcon } from "../icons";
import type { TreeViewNode, TreeViewProps } from "../../types/tree-view";

// Hierarchical list that follows the WAI-ARIA tree pattern: one tab stop, Arrow keys to move,
// open and close parents (Right and Left), Home and End, `*` to open the siblings, typing to
// jump to a label, Enter or Space to select. Rows are a flat list carrying `aria-level`,
// `aria-posinset` and `aria-setsize`, so a tree of ten thousand rows can set `virtualized` to
// render only the rows in view and still announce "row 5000 of 10000". Use the `node` slot for
// custom row content and the `loading`, `error` and `empty` slots for the states.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TreeViewProps>(), {
  label: undefined,
  expanded: undefined,
  defaultExpanded: () => [],
  selected: undefined,
  defaultSelected: () => [],
  selectionMode: "single",
  virtualized: false,
  height: 320,
  rowHeight: 32,
  overscan: 4,
  size: "md",
  emptyMessage: "No items",
  loading: false,
  loadingMessage: "Loading...",
  error: false,
  errorMessage: "Something went wrong",
  retryLabel: "Try again",
  onRetry: undefined,
});

const emit = defineEmits<{
  /** `v-model:expanded`: the open parents changed. */
  (e: "update:expanded", expanded: string[]): void;
  /** `v-model:selected`: the selected rows changed. */
  (e: "update:selected", selected: string[]): void;
}>();

defineSlots<{
  /** Content of one row; receives `{ node }`. The chevron stays. */
  node?: (scope: { node: TreeViewNode }) => unknown;
  empty?: () => unknown;
  loading?: () => unknown;
  error?: () => unknown;
}>();

const attrs = useAttrs();
const tree = useTreeView(props, emit);
const inState = computed(() => props.loading || props.error || props.nodes.length === 0);
// The accessible name belongs to the tree, everything else to the root.
const rootAttrs = computed(() => {
  const { "aria-label": _label, "aria-labelledby": _labelledBy, ...rest } = attrs;
  return rest;
});
const treeName = computed(() => ({
  label: props.label ?? (attrs["aria-label"] as string | undefined),
  labelledBy: attrs["aria-labelledby"] as string | undefined,
}));
function setTreeRef(element: unknown): void {
  tree.treeRef.value = element as HTMLElement | null;
}
const rootStyle = computed(() =>
  props.virtualized ? { "--mild-tree-view-row": `${props.rowHeight}px` } : undefined,
);
</script>

<template>
  <div
    v-bind="rootAttrs"
    :aria-busy="loading || undefined"
    :class="treeViewVariants({ size, virtualized })"
    :style="rootStyle"
  >
    <DataState
      v-if="inState"
      block="mild-tree-view"
      :loading="loading"
      :loading-message="loadingMessage"
      :error="error"
      :error-message="errorMessage"
      :retry-label="retryLabel"
      :on-retry="onRetry"
      :empty-message="emptyMessage"
    >
      <template v-if="$slots.loading" #loading><slot name="loading" /></template>
      <template v-if="$slots.error" #error><slot name="error" /></template>
      <template v-if="$slots.empty" #empty><slot name="empty" /></template>
    </DataState>
    <div
      v-else
      :ref="setTreeRef"
      role="tree"
      :aria-label="treeName.label"
      :aria-labelledby="treeName.labelledBy"
      :aria-multiselectable="selectionMode === 'multiple' || undefined"
      class="mild-tree-view__tree"
      :style="virtualized ? { height: `${height}px` } : undefined"
      :tabindex="tree.treeTabStop.value ? 0 : -1"
      @keydown="tree.onKeydown"
      @focus="tree.onTreeFocus"
      @scroll="virtualized ? tree.onScroll($event) : undefined"
    >
      <div
        :style="
          virtualized
            ? {
                paddingTop: `${tree.windowed.value.before}px`,
                paddingBottom: `${tree.windowed.value.after}px`,
              }
            : undefined
        "
      >
        <div
          v-for="(row, offset) in tree.shown.value"
          :key="row.id"
          role="treeitem"
          :data-id="row.id"
          class="mild-tree-view__item"
          :style="{ '--mild-tree-level': row.level }"
          :tabindex="tree.windowed.value.start + offset === tree.tabStop.value ? 0 : -1"
          :aria-level="row.level"
          :aria-posinset="row.posInSet"
          :aria-setsize="row.setSize"
          :aria-expanded="row.hasChildren ? row.expanded : undefined"
          :aria-selected="row.disabled ? undefined : tree.selected.value.includes(row.id)"
          :aria-disabled="row.disabled || undefined"
          @click="tree.onRowClick(row)"
          @focus="tree.onRowFocus(row)"
        >
          <span
            aria-hidden="true"
            class="mild-tree-view__toggle"
            @click="row.hasChildren ? tree.onToggleClick(row, $event) : undefined"
          >
            <ChevronRightIcon v-if="row.hasChildren" />
          </span>
          <span class="mild-tree-view__label">
            <slot name="node" :node="row.node">{{ row.label }}</slot>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
