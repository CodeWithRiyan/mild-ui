// Carousel component types
import type * as React from "react";
import type { DataStateProps } from "./data-state";

export interface CarouselProps<Item = unknown>
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange">, DataStateProps {
  items: Item[];
  /** Renders one slide. Default: the item as text. */
  renderItem?: (item: Item, index: number) => React.ReactNode;
  /** Controlled current slide, starting at 0. */
  index?: number;
  /** Initial slide when uncontrolled. Default `0`. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Wraps from the last slide to the first. Default `true`. */
  loop?: boolean;
  /** Rotates through the slides. Stops on hover, on focus, with the pause button and under reduced motion. */
  autoplay?: boolean;
  /** Milliseconds each slide stays when `autoplay`. Default `5000`. */
  interval?: number;
  /** Shows the previous and next buttons. Default `true`. */
  showControls?: boolean;
  /** Shows the slide indicators. Default `true`. */
  showIndicators?: boolean;
  size?: "sm" | "md" | "lg";
  /** Name of the carousel. Default `"Carousel"`. */
  label?: string;
  /** Name of the indicator group. Default `"Choose a slide"`. */
  indicatorsLabel?: string;
  /** Default `"Previous slide"`. */
  previousLabel?: string;
  /** Default `"Next slide"`. */
  nextLabel?: string;
  /** Default `"Pause slide rotation"`. */
  pauseLabel?: string;
  /** Default `"Start slide rotation"`. */
  playLabel?: string;
  /** Name of an indicator. Default `"Slide N"`. */
  getIndicatorLabel?: (index: number) => string;
  /** Default `"No slides"`. */
  emptyMessage?: string;
}
