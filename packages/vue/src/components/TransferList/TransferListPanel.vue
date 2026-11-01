<!-- packages/vue/src/components/TransferList/TransferListPanel.vue -->
<script setup lang="ts">
// One side of a TransferList: a titled, searchable, multi-select listbox.
import { computed, ref } from "vue";
import { filterItems, selectableIds, toggleId } from "@mild-ui/primitives/transfer-list";
import { useId } from "../../composables/useId";
import type { TransferListItem } from "../../types/transfer-list";

const props = defineProps<{
  title: string;
  items: TransferListItem[];
  /** Ids picked in this list. */
  picked: string[];
  query: string;
  searchable: boolean;
  searchLabel: string;
  countText: string;
  disabled: boolean;
}>();

const emit = defineEmits<{
  (e: "update:picked", picked: string[]): void;
  (e: "update:query", query: string): void;
  /** Enter was pressed on this item. */
  (e: "move", id: string): void;
}>();

const titleId = useId("mild-transfer-title");
const listRef = ref<HTMLElement | null>(null);
const activeId = ref<string | null>(null);
const visible = computed(() => filterItems(props.items, props.query));
const tabStopId = computed(
  () =>
    (
      visible.value.find((item) => item.id === activeId.value && !item.disabled) ??
      visible.value.find((item) => !item.disabled)
    )?.id,
);

function nextFocusId(from: string, key: string): string | null {
  const enabled = visible.value.filter((item) => !item.disabled);
  if (enabled.length === 0) return null;
  if (key === "Home") return enabled[0].id;
  if (key === "End") return enabled[enabled.length - 1].id;
  const at = enabled.findIndex((item) => item.id === from);
  if (key === "ArrowDown") return enabled[Math.min(enabled.length - 1, at + 1)].id;
  if (key === "ArrowUp") return enabled[Math.max(0, at === -1 ? 0 : at - 1)].id;
  return null;
}

function focusItem(id: string): void {
  activeId.value = id;
  const options = Array.from(listRef.value?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
  options.find((option) => option.getAttribute("data-id") === id)?.focus();
}

function onKeydown(event: KeyboardEvent): void {
  const id = (event.target as HTMLElement).getAttribute("data-id");
  if (id === null || props.disabled) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
    event.preventDefault();
    emit("update:picked", selectableIds(visible.value));
  } else if (event.key === " ") {
    event.preventDefault();
    emit("update:picked", toggleId(props.picked, id));
  } else if (event.key === "Enter") {
    event.preventDefault();
    emit("move", id);
  } else {
    const target = nextFocusId(id, event.key);
    if (target === null) return;
    event.preventDefault();
    focusItem(target);
  }
}

function onClick(item: TransferListItem): void {
  if (item.disabled || props.disabled) return;
  emit("update:picked", toggleId(props.picked, item.id));
}
</script>

<template>
  <section class="mild-transfer-list__panel">
    <div class="mild-transfer-list__header">
      <h3 :id="titleId" class="mild-transfer-list__title">{{ title }}</h3>
      <span class="mild-transfer-list__count">{{ countText }}</span>
    </div>
    <input
      v-if="searchable"
      type="search"
      class="mild-transfer-list__search"
      :aria-label="searchLabel"
      :value="query"
      :disabled="disabled"
      @input="emit('update:query', ($event.target as HTMLInputElement).value)"
    />
    <ul
      ref="listRef"
      role="listbox"
      aria-multiselectable="true"
      :aria-labelledby="titleId"
      class="mild-transfer-list__list"
      @keydown="onKeydown"
    >
      <li
        v-for="item in visible"
        :key="item.id"
        role="option"
        :data-id="item.id"
        class="mild-transfer-list__option"
        :aria-selected="picked.includes(item.id)"
        :aria-disabled="item.disabled || disabled || undefined"
        :tabindex="item.id === tabStopId ? 0 : -1"
        @focus="activeId = item.id"
        @click="onClick(item)"
      >
        {{ item.label }}
      </li>
    </ul>
  </section>
</template>
