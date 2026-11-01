<!-- packages/vue/src/components/TransferList/TransferList.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { filterItems, moveIds, selectableIds, splitItems } from "@mild-ui/primitives/transfer-list";
import { useControllableState } from "../../composables/useControllableState";
import DataState from "../../internal/DataState.vue";
import { transferListVariants } from "../../utils/data-interaction";
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "../icons";
import TransferListPanel from "./TransferListPanel.vue";
import type { TransferListProps } from "../../types/transfer-list";

// Two lists and the buttons that move items between them. Each list is a multi-select listbox
// (Arrow keys, Home and End to move, Space to pick, Ctrl+A to pick all, Enter to move one item
// across), with four buttons for moving the picked or all items. The value is the list of ids
// in the target list. Moves are announced in a polite live region. Use the `loading`, `error`
// and `empty` slots to customize the states.
type Direction = "toTarget" | "toSource";

const props = withDefaults(defineProps<TransferListProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  sourceTitle: "Available",
  targetTitle: "Selected",
  searchable: false,
  label: "Transfer list",
  getSearchLabel: (title: string) => `Search ${title}`,
  getMoveLabel: (title: string) => `Move selected to ${title}`,
  getMoveAllLabel: (title: string) => `Move all to ${title}`,
  getMovedText: (count: number, title: string) =>
    `${count} ${count === 1 ? "item" : "items"} moved to ${title}`,
  getCountText: (picked: number, total: number) => `${picked} of ${total} selected`,
  disabled: false,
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
  /** `v-model`: the ids in the target list changed. */
  (e: "update:modelValue", value: string[]): void;
  /** The ids in the target list changed. */
  (e: "change", value: string[]): void;
}>();

defineSlots<{
  empty?: () => unknown;
  loading?: () => unknown;
  error?: () => unknown;
}>();

const { state: targetIds, set: setTargetIds } = useControllableState<string[]>(
  () => props.modelValue,
  props.defaultValue,
  (next) => {
    emit("update:modelValue", next);
    emit("change", next);
  },
);
const picked = ref<Record<Direction, string[]>>({ toTarget: [], toSource: [] });
const queries = ref<Record<Direction, string>>({ toTarget: "", toSource: "" });
const announcement = ref("");

const lists = computed(() => {
  const { source, target } = splitItems(props.items, targetIds.value);
  return { toTarget: source, toSource: target };
});
const titles = computed(() => ({ toTarget: props.targetTitle, toSource: props.sourceTitle }));
const inState = computed(() => props.loading || props.error || props.items.length === 0);

function livePicked(direction: Direction): string[] {
  return picked.value[direction].filter((id) =>
    lists.value[direction].some((item) => item.id === id),
  );
}

function movableIds(direction: Direction, all: boolean): string[] {
  if (!all) return livePicked(direction);
  return selectableIds(filterItems(lists.value[direction], queries.value[direction]));
}

function move(direction: Direction, ids: string[]): void {
  const next = moveIds(props.items, targetIds.value, ids, direction);
  const before = targetIds.value;
  setTargetIds(next);
  picked.value = { ...picked.value, [direction]: [] };
  announcement.value = props.getMovedText(
    Math.abs(next.length - before.length),
    titles.value[direction],
  );
}

const buttons = computed(() => {
  const spec: { direction: Direction; all: boolean; key: string }[] = [
    { direction: "toTarget", all: true, key: "all-right" },
    { direction: "toTarget", all: false, key: "right" },
    { direction: "toSource", all: false, key: "left" },
    { direction: "toSource", all: true, key: "all-left" },
  ];
  return spec.map((entry) => {
    const ids = movableIds(entry.direction, entry.all);
    const title = titles.value[entry.direction];
    return {
      ...entry,
      ids,
      label: entry.all ? props.getMoveAllLabel(title) : props.getMoveLabel(title),
    };
  });
});
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    :aria-busy="loading || undefined"
    :class="transferListVariants({ size })"
  >
    <DataState
      v-if="inState"
      block="mild-transfer-list"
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
    <template v-else>
      <TransferListPanel
        :title="sourceTitle"
        :items="lists.toTarget"
        :picked="livePicked('toTarget')"
        :query="queries.toTarget"
        :searchable="searchable"
        :search-label="getSearchLabel(sourceTitle)"
        :count-text="getCountText(livePicked('toTarget').length, lists.toTarget.length)"
        :disabled="disabled"
        @update:picked="picked = { ...picked, toTarget: $event }"
        @update:query="queries = { ...queries, toTarget: $event }"
        @move="move('toTarget', [$event])"
      />
      <div class="mild-transfer-list__actions">
        <button
          v-for="button in buttons"
          :key="button.key"
          type="button"
          class="mild-transfer-list__move"
          :aria-label="button.label"
          :disabled="disabled || button.ids.length === 0"
          @click="move(button.direction, button.ids)"
        >
          <ChevronsRightIcon v-if="button.key === 'all-right'" />
          <ChevronRightIcon v-else-if="button.key === 'right'" />
          <ChevronLeftIcon v-else-if="button.key === 'left'" />
          <ChevronsLeftIcon v-else />
        </button>
      </div>
      <TransferListPanel
        :title="targetTitle"
        :items="lists.toSource"
        :picked="livePicked('toSource')"
        :query="queries.toSource"
        :searchable="searchable"
        :search-label="getSearchLabel(targetTitle)"
        :count-text="getCountText(livePicked('toSource').length, lists.toSource.length)"
        :disabled="disabled"
        @update:picked="picked = { ...picked, toSource: $event }"
        @update:query="queries = { ...queries, toSource: $event }"
        @move="move('toSource', [$event])"
      />
      <span aria-live="polite" class="mild-transfer-list__status">{{ announcement }}</span>
    </template>
  </div>
</template>
