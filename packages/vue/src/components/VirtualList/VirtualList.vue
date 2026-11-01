<!-- packages/vue/src/components/VirtualList/VirtualList.vue -->
<script setup lang="ts" generic="Item">
import { computed, ref } from "vue";
import { computeVirtualWindow, keyScrollOffset } from "@mild-ui/primitives/virtual-list";
import { virtualListVariants } from "../../utils/pagination";
import { Spinner } from "../Spinner";
import type { VirtualListProps } from "../../types/virtual-list";

// Long list that renders only the items in view, between two spacers that keep the scrollbar
// honest. Items have a fixed `itemHeight`. The list is a keyboard-reachable scrolling region:
// Arrow, PageUp/PageDown, Home and End scroll it. Each item carries `aria-posinset` and
// `aria-setsize`, so assistive tech still reports "item 5000 of 10000". Empty, loading and error
// states replace the list; use the `empty`, `loading` and `error` slots to customize them.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<VirtualListProps<Item>>(), {
  itemKey: undefined,
  itemHeight: 40,
  height: 320,
  overscan: 4,
  loading: false,
  loadingMessage: "Loading...",
  error: false,
  errorMessage: "Something went wrong",
  retryLabel: "Try again",
  emptyMessage: "No items",
  onRetry: undefined,
});

defineSlots<{
  /** Content of one item; receives `{ item, index }`. */
  item?: (scope: { item: Item; index: number }) => unknown;
  empty?: () => unknown;
  loading?: () => unknown;
  error?: () => unknown;
}>();

const scrollOffset = ref(0);
const view = computed(() => ({
  count: props.items.length,
  itemSize: props.itemHeight,
  viewportSize: props.height,
  scrollOffset: scrollOffset.value,
}));
const windowed = computed(() => computeVirtualWindow({ ...view.value, overscan: props.overscan }));
const shown = computed(() =>
  props.items
    .slice(windowed.value.start, windowed.value.end)
    .map((item, offset) => ({ item, index: windowed.value.start + offset })),
);

function onScroll(event: Event): void {
  scrollOffset.value = (event.currentTarget as HTMLElement).scrollTop;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.target !== event.currentTarget) return;
  const next = keyScrollOffset(event.key, view.value);
  if (next === null) return;
  event.preventDefault();
  (event.currentTarget as HTMLElement).scrollTop = next;
  scrollOffset.value = next;
}
</script>

<template>
  <!-- The scrolling region must be reachable by keyboard (WCAG 2.1.1). -->
  <div
    :class="virtualListVariants()"
    :style="{ height: `${height}px` }"
    tabindex="0"
    :aria-busy="loading || undefined"
    v-bind="$attrs"
    @scroll="onScroll"
    @keydown="onKeydown"
  >
    <slot v-if="loading" name="loading"><Spinner size="sm" :label="loadingMessage" /></slot>
    <slot v-else-if="error" name="error">
      <div role="alert" class="mild-virtual-list__message">
        <span>{{ errorMessage }}</span>
        <button v-if="onRetry" type="button" class="mild-virtual-list__retry" @click="onRetry">
          {{ retryLabel }}
        </button>
      </div>
    </slot>
    <slot v-else-if="items.length === 0" name="empty">
      <p class="mild-virtual-list__message">{{ emptyMessage }}</p>
    </slot>
    <ul
      v-else
      role="list"
      class="mild-virtual-list__list"
      :style="{ paddingTop: `${windowed.before}px`, paddingBottom: `${windowed.after}px` }"
    >
      <li
        v-for="entry in shown"
        :key="itemKey ? itemKey(entry.item, entry.index) : entry.index"
        class="mild-virtual-list__item"
        :style="{ height: `${itemHeight}px` }"
        :aria-posinset="entry.index + 1"
        :aria-setsize="items.length"
      >
        <slot name="item" :item="entry.item" :index="entry.index">{{ entry.item }}</slot>
      </li>
    </ul>
  </div>
</template>
