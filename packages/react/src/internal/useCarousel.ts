// packages/react/src/internal/useCarousel.ts
// State of Carousel: the current slide, the autoplay timer and the reasons it holds back (the
// pause button, hover, focus inside, reduced motion).
import * as React from "react";
import {
  DEFAULT_INTERVAL,
  clampIndex,
  indicatorTarget,
  nextIndex,
  prefersReducedMotion,
  previousIndex,
  shouldAutoplay,
} from "@mild-ui/primitives/carousel";
import type { CarouselProps } from "../types";
import { useControllableState } from "../hooks/useControllableState";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    setReduced(prefersReducedMotion());
    if (typeof matchMedia !== "function") return;
    const query = matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (): void => setReduced(query.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

export function useCarousel(props: CarouselProps<unknown>) {
  const { items, loop = true, autoplay = false, interval = DEFAULT_INTERVAL } = props;
  const count = items.length;
  const [indexState, setIndex] = useControllableState(
    props.index,
    props.defaultIndex ?? 0,
    props.onIndexChange,
  );
  const current = clampIndex(indexState, count);
  const [paused, setPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const reducedMotion = useReducedMotion();
  const playing = shouldAutoplay({ autoplay, count, paused, hovered, focused, reducedMotion });

  React.useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex(nextIndex(current, count, loop)), interval);
    return () => clearTimeout(timer);
  }, [playing, current, count, loop, interval, setIndex]);

  const goTo = (index: number): void => {
    if (index !== current) setIndex(index);
  };

  const onIndicatorKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
    const rtl = event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    const target = indicatorTarget(event.key, current, count, rtl);
    if (target === null) return;
    event.preventDefault();
    goTo(target);
    const tabs = event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[target]?.focus();
  };

  return {
    count,
    current,
    loop,
    playing,
    paused,
    showPause: autoplay && count > 1 && !reducedMotion,
    goTo,
    next: () => goTo(nextIndex(current, count, loop)),
    previous: () => goTo(previousIndex(current, count, loop)),
    togglePaused: () => setPaused((value) => !value),
    onIndicatorKeyDown,
    rootEvents: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
  };
}
