<!-- packages/vue/src/components/Carousel/Carousel.vue -->
<script setup lang="ts" generic="Item">
import { computed } from "vue";
import { describeSlide } from "@mild-ui/primitives/carousel";
import { useId } from "../../composables/useId";
import DataState from "../../internal/DataState.vue";
import { useCarousel } from "../../internal/useCarousel";
import { carouselVariants } from "../../utils/data-interaction";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "../icons";
import type { CarouselProps } from "../../types/carousel";

// Slideshow that follows the WAI-ARIA carousel pattern: a labelled region whose slides each say
// "N of M", previous and next buttons, and slide indicators that work as tabs (Arrow keys, Home
// and End). With `autoplay` a pause button comes first, and rotation stops on hover, on focus
// inside, when the pause button is on and under reduced motion; the slides are announced only
// while it is not rotating. Render a slide with the `item` slot; use the `loading`, `error` and
// `empty` slots to customize the states.
const props = withDefaults(defineProps<CarouselProps<Item>>(), {
  modelValue: undefined,
  defaultIndex: 0,
  loop: true,
  autoplay: false,
  interval: 5000,
  showControls: true,
  showIndicators: true,
  size: "md",
  label: "Carousel",
  indicatorsLabel: "Choose a slide",
  previousLabel: "Previous slide",
  nextLabel: "Next slide",
  pauseLabel: "Pause slide rotation",
  playLabel: "Start slide rotation",
  getIndicatorLabel: (index: number) => `Slide ${index + 1}`,
  emptyMessage: "No slides",
  loading: false,
  loadingMessage: "Loading...",
  error: false,
  errorMessage: "Something went wrong",
  retryLabel: "Try again",
  onRetry: undefined,
});

const emit = defineEmits<{
  /** `v-model`: the slide changed. */
  (e: "update:modelValue", index: number): void;
  /** The slide changed. */
  (e: "change", index: number): void;
}>();

defineSlots<{
  /** Content of one slide; receives `{ item, index }`. Default: the item as text. */
  item?: (scope: { item: Item; index: number }) => unknown;
  empty?: () => unknown;
  loading?: () => unknown;
  error?: () => unknown;
}>();

const id = useId("mild-carousel");
const carousel = useCarousel(props, emit);
const inState = computed(() => props.loading || props.error || props.items.length === 0);
const slideRole = computed(() => (props.showIndicators ? "tabpanel" : "group"));
</script>

<template>
  <section
    aria-roledescription="carousel"
    :aria-label="label"
    :aria-busy="loading || undefined"
    :class="carouselVariants({ size })"
    @mouseenter="carousel.onMouseenter"
    @mouseleave="carousel.onMouseleave"
    @focusin="carousel.onFocusin"
    @focusout="carousel.onFocusout"
  >
    <DataState
      v-if="inState"
      block="mild-carousel"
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
      <div v-if="showControls" class="mild-carousel__controls">
        <button
          v-if="carousel.showPause.value"
          type="button"
          class="mild-carousel__control"
          :aria-label="carousel.paused.value ? playLabel : pauseLabel"
          @click="carousel.togglePaused"
        >
          <PlayIcon v-if="carousel.paused.value" />
          <PauseIcon v-else />
        </button>
        <button
          type="button"
          class="mild-carousel__control"
          :aria-label="previousLabel"
          :disabled="!loop && carousel.current.value === 0"
          @click="carousel.previous"
        >
          <ChevronLeftIcon />
        </button>
        <button
          type="button"
          class="mild-carousel__control"
          :aria-label="nextLabel"
          :disabled="!loop && carousel.current.value === carousel.count.value - 1"
          @click="carousel.next"
        >
          <ChevronRightIcon />
        </button>
      </div>
      <div class="mild-carousel__viewport" :aria-live="carousel.playing.value ? 'off' : 'polite'">
        <div
          v-for="(item, position) in items"
          :id="`${id}-slide-${position}`"
          :key="position"
          :role="slideRole"
          aria-roledescription="slide"
          :aria-label="describeSlide(position, carousel.count.value)"
          class="mild-carousel__slide"
          :hidden="position !== carousel.current.value"
        >
          <slot name="item" :item="item" :index="position">{{ item }}</slot>
        </div>
      </div>
      <div
        v-if="showIndicators"
        role="tablist"
        :aria-label="indicatorsLabel"
        class="mild-carousel__indicators"
        @keydown="carousel.onIndicatorKeydown"
      >
        <button
          v-for="(_, position) in items"
          :key="position"
          type="button"
          role="tab"
          class="mild-carousel__indicator"
          :aria-label="getIndicatorLabel(position)"
          :aria-selected="position === carousel.current.value"
          :aria-controls="`${id}-slide-${position}`"
          :tabindex="position === carousel.current.value ? 0 : -1"
          @click="carousel.goTo(position)"
        />
      </div>
    </template>
  </section>
</template>
