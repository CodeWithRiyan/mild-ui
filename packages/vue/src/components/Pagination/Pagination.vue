<!-- packages/vue/src/components/Pagination/Pagination.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { clampPage, describePage, getPaginationItems } from "@mild-ui/primitives/pagination";
import { paginationVariants } from "../../utils/pagination";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import type { PaginationProps } from "../../types/pagination";

// Page navigation. `mode="page"` (default) shows numbered buttons with ellipses and marks the
// current one with `aria-current="page"`; `mode="cursor"` shows only previous and next, for APIs
// that page by cursor. It is a `nav` landmark, so name it with `label` when a page has several.
// The current page can be controlled (`v-model`) or left to the component.
const props = withDefaults(defineProps<PaginationProps>(), {
  mode: "page",
  size: "md",
  disabled: false,
  loading: false,
  label: "Pagination",
  previousLabel: "Previous page",
  nextLabel: "Next page",
  modelValue: undefined,
  defaultPage: 1,
  pageCount: 1,
  siblings: undefined,
  boundaries: undefined,
  getPageLabel: (page: number) => `Page ${page}`,
  getStatusText: describePage,
  hasPrevious: false,
  hasNext: false,
});

const emit = defineEmits<{
  /** `v-model`: the page changed (page mode). */
  (e: "update:modelValue", page: number): void;
  /** The page changed (page mode). */
  (e: "change", page: number): void;
  /** Previous was activated (cursor mode). */
  (e: "previous"): void;
  /** Next was activated (cursor mode). */
  (e: "next"): void;
}>();

const internalPage = ref(props.defaultPage);
const page = computed(() => clampPage(props.modelValue ?? internalPage.value, props.pageCount));
const inert = computed(() => props.disabled || props.loading);
const cursor = computed(() => props.mode === "cursor");
const items = computed(() =>
  cursor.value
    ? []
    : getPaginationItems({
        page: page.value,
        pageCount: props.pageCount,
        siblings: props.siblings,
        boundaries: props.boundaries,
      }),
);

function goTo(next: number): void {
  const target = clampPage(next, props.pageCount);
  if (target === page.value) return;
  if (props.modelValue === undefined) internalPage.value = target;
  emit("update:modelValue", target);
  emit("change", target);
}

function previous(): void {
  if (cursor.value) emit("previous");
  else goTo(page.value - 1);
}

function next(): void {
  if (cursor.value) emit("next");
  else goTo(page.value + 1);
}
</script>

<template>
  <nav :aria-label="label" :aria-busy="loading || undefined" :class="paginationVariants({ size })">
    <ul class="mild-pagination__list">
      <li>
        <button
          type="button"
          class="mild-pagination__item mild-pagination__item--step"
          :aria-label="previousLabel"
          :disabled="inert || (cursor ? !hasPrevious : page <= 1)"
          @click="previous"
        >
          <ChevronLeftIcon aria-hidden="true" />
        </button>
      </li>
      <template v-for="item in items" :key="item.type === 'page' ? item.page : item.key">
        <li v-if="item.type === 'ellipsis'" aria-hidden="true" class="mild-pagination__ellipsis">
          …
        </li>
        <li v-else>
          <button
            type="button"
            class="mild-pagination__item"
            :aria-label="getPageLabel(item.page)"
            :aria-current="item.current ? 'page' : undefined"
            :disabled="inert"
            @click="goTo(item.page)"
          >
            {{ item.page }}
          </button>
        </li>
      </template>
      <li>
        <button
          type="button"
          class="mild-pagination__item mild-pagination__item--step"
          :aria-label="nextLabel"
          :disabled="inert || (cursor ? !hasNext : page >= pageCount)"
          @click="next"
        >
          <ChevronRightIcon aria-hidden="true" />
        </button>
      </li>
    </ul>
    <span v-if="!cursor" aria-live="polite" class="mild-pagination__status">
      {{ getStatusText(page, pageCount) }}
    </span>
  </nav>
</template>
