// packages/vue/src/internal/useCarousel.ts
// State of Carousel: the current slide, the autoplay timer and the reasons it holds back (the
// pause button, hover, focus inside, reduced motion). Timers and media queries start on mount,
// so server rendering stays free of them.
import { computed, onMounted, onUnmounted, ref, watchEffect } from "vue";
import {
  clampIndex,
  indicatorTarget,
  nextIndex,
  prefersReducedMotion,
  previousIndex,
  shouldAutoplay,
} from "@mild-ui/primitives/carousel";
import { useControllableState } from "../composables/useControllableState";
import type { CarouselProps } from "../types/carousel";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export interface CarouselEmit {
  (e: "update:modelValue", index: number): void;
  (e: "change", index: number): void;
}

function useReducedMotion() {
  const reduced = ref(false);
  let query: MediaQueryList | null = null;
  const onChange = (): void => {
    reduced.value = prefersReducedMotion();
  };
  onMounted(() => {
    reduced.value = prefersReducedMotion();
    if (typeof matchMedia !== "function") return;
    query = matchMedia(REDUCED_MOTION_QUERY);
    query.addEventListener("change", onChange);
  });
  onUnmounted(() => query?.removeEventListener("change", onChange));
  return reduced;
}

export function useCarousel(
  props: Required<Pick<CarouselProps, "loop" | "autoplay" | "interval" | "defaultIndex">> &
    CarouselProps,
  emit: CarouselEmit,
) {
  const count = computed(() => props.items.length);
  const { state, set } = useControllableState<number>(
    () => props.modelValue,
    props.defaultIndex,
    (index) => {
      emit("update:modelValue", index);
      emit("change", index);
    },
  );
  const current = computed(() => clampIndex(state.value, count.value));
  const paused = ref(false);
  const hovered = ref(false);
  const focused = ref(false);
  const mounted = ref(false);
  const reducedMotion = useReducedMotion();
  onMounted(() => {
    mounted.value = true;
  });
  const playing = computed(
    () =>
      mounted.value &&
      shouldAutoplay({
        autoplay: props.autoplay,
        count: count.value,
        paused: paused.value,
        hovered: hovered.value,
        focused: focused.value,
        reducedMotion: reducedMotion.value,
      }),
  );

  watchEffect((onCleanup) => {
    if (!playing.value) return;
    // Read here so each slide change restarts the timer.
    const index = current.value;
    const timer = setTimeout(() => set(nextIndex(index, count.value, props.loop)), props.interval);
    onCleanup(() => clearTimeout(timer));
  });

  function goTo(index: number): void {
    if (index !== current.value) set(index);
  }

  function onIndicatorKeydown(event: KeyboardEvent): void {
    const list = event.currentTarget as HTMLElement;
    const rtl = list.closest("[dir]")?.getAttribute("dir") === "rtl";
    const target = indicatorTarget(event.key, current.value, count.value, rtl);
    if (target === null) return;
    event.preventDefault();
    goTo(target);
    list.querySelectorAll<HTMLElement>('[role="tab"]')[target].focus();
  }

  return {
    count,
    current,
    playing,
    paused,
    showPause: computed(() => props.autoplay && count.value > 1 && !reducedMotion.value),
    goTo,
    next: () => goTo(nextIndex(current.value, count.value, props.loop)),
    previous: () => goTo(previousIndex(current.value, count.value, props.loop)),
    togglePaused: () => {
      paused.value = !paused.value;
    },
    onIndicatorKeydown,
    onMouseenter: () => {
      hovered.value = true;
    },
    onMouseleave: () => {
      hovered.value = false;
    },
    onFocusin: () => {
      focused.value = true;
    },
    onFocusout: (event: FocusEvent) => {
      if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
        focused.value = false;
      }
    },
  };
}
