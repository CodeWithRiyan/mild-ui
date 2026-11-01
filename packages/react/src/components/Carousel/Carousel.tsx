"use client";

// packages/react/src/components/Carousel/Carousel.tsx
import * as React from "react";
import { describeSlide } from "@mild-ui/primitives/carousel";
import type { CarouselProps } from "../../types";
import { renderDataState } from "../../internal/dataState";
import { useCarousel } from "../../internal/useCarousel";
import { carouselVariants } from "../../utils";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "../icons";

function CarouselInner<Item>(props: CarouselProps<Item>, ref: React.ForwardedRef<HTMLElement>) {
  const {
    items,
    renderItem = (item: Item) => String(item),
    index: _index,
    defaultIndex: _defaultIndex,
    onIndexChange: _onIndexChange,
    loop: _loop,
    autoplay: _autoplay,
    interval: _interval,
    showControls = true,
    showIndicators = true,
    size = "md",
    label = "Carousel",
    indicatorsLabel = "Choose a slide",
    previousLabel = "Previous slide",
    nextLabel = "Next slide",
    pauseLabel = "Pause slide rotation",
    playLabel = "Start slide rotation",
    getIndicatorLabel = (position: number) => `Slide ${position + 1}`,
    emptyMessage = "No slides",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    emptyState,
    className,
    ...rest
  } = props;
  const carousel = useCarousel(props as CarouselProps<unknown>);
  const id = React.useId();
  const state = renderDataState({
    block: "mild-carousel",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    empty: items.length === 0,
    emptyMessage,
    emptyState,
  });
  const slideRole = showIndicators ? "tabpanel" : "group";

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={label}
      aria-busy={loading || undefined}
      className={carouselVariants({ size, className })}
      {...carousel.rootEvents}
      {...rest}
    >
      {state ?? (
        <>
          {showControls && (
            <div className="mild-carousel__controls">
              {carousel.showPause && (
                <button
                  type="button"
                  className="mild-carousel__control"
                  aria-label={carousel.paused ? playLabel : pauseLabel}
                  onClick={carousel.togglePaused}
                >
                  {carousel.paused ? <PlayIcon /> : <PauseIcon />}
                </button>
              )}
              <button
                type="button"
                className="mild-carousel__control"
                aria-label={previousLabel}
                disabled={!carousel.loop && carousel.current === 0}
                onClick={carousel.previous}
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                className="mild-carousel__control"
                aria-label={nextLabel}
                disabled={!carousel.loop && carousel.current === carousel.count - 1}
                onClick={carousel.next}
              >
                <ChevronRightIcon />
              </button>
            </div>
          )}
          <div className="mild-carousel__viewport" aria-live={carousel.playing ? "off" : "polite"}>
            {items.map((item, position) => (
              <div
                key={position}
                id={`${id}-slide-${position}`}
                role={slideRole}
                aria-roledescription="slide"
                aria-label={describeSlide(position, carousel.count)}
                className="mild-carousel__slide"
                hidden={position !== carousel.current}
              >
                {renderItem(item, position)}
              </div>
            ))}
          </div>
          {showIndicators && (
            // The tablist handles the arrow keys for its tabs (the carousel tabs pattern).
            // eslint-disable-next-line jsx-a11y/interactive-supports-focus
            <div
              role="tablist"
              aria-label={indicatorsLabel}
              className="mild-carousel__indicators"
              onKeyDown={carousel.onIndicatorKeyDown}
            >
              {items.map((_, position) => (
                <button
                  key={position}
                  type="button"
                  role="tab"
                  className="mild-carousel__indicator"
                  aria-label={getIndicatorLabel(position)}
                  aria-selected={position === carousel.current}
                  aria-controls={`${id}-slide-${position}`}
                  tabIndex={position === carousel.current ? 0 : -1}
                  onClick={() => carousel.goTo(position)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/**
 * Slideshow that follows the WAI-ARIA carousel pattern: a labelled region whose slides each say
 * "N of M", previous and next buttons, and slide indicators that work as tabs (Arrow keys, Home
 * and End). With `autoplay` a pause button comes first, and rotation stops on hover, on focus
 * inside, when the pause button is on and under reduced motion; the slides are announced only
 * while it is not rotating.
 */
export const Carousel = React.forwardRef(CarouselInner) as <Item>(
  props: CarouselProps<Item> & { ref?: React.Ref<HTMLElement> },
) => React.ReactElement;
(Carousel as unknown as { displayName: string }).displayName = "Carousel";
