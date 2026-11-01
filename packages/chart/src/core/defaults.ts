import type { PlotArea, ViewBox } from "./chart.types.js";

/** More series than this stop being readable at phone width, so the rest are dropped. */
export const MAX_SERIES = 4;

/** Drawing units, not pixels: the SVG scales to its container, 360 being the narrowest phone. */
export const VIEWBOX: ViewBox = { width: 360, height: 240 };
export const VIEWBOX_WIDTH = VIEWBOX.width;
export const VIEWBOX_HEIGHT = VIEWBOX.height;

const PADDING = { top: 12, right: 12, bottom: 28, left: 44 } as const;
export const PLOT: PlotArea = {
  left: PADDING.left,
  top: PADDING.top,
  right: VIEWBOX_WIDTH - PADDING.right,
  bottom: VIEWBOX_HEIGHT - PADDING.bottom,
  width: VIEWBOX_WIDTH - PADDING.left - PADDING.right,
  height: VIEWBOX_HEIGHT - PADDING.top - PADDING.bottom,
};

export const TARGET_TICK_COUNT = 5;
/** Narrowest horizontal room a category label gets before labels are skipped. */
export const MIN_LABEL_SPACING = 36;
/** Share of a category's band that its bars fill. */
export const BAND_FILL = 0.7;
export const MARKER_RADIUS = 3.5;
export const DEFAULT_LOCALE = "en-US";
export const GAP_CELL = "—";

export const DEFAULT_CATEGORY_HEADER = "Category";
export const DEFAULT_LOADING_MESSAGE = "Loading chart…";
export const DEFAULT_ERROR_MESSAGE = "The chart could not be loaded.";
export const DEFAULT_EMPTY_MESSAGE = "There is no data to show.";
export const SHOW_TABLE_LABEL = "Show data table";
export const HIDE_TABLE_LABEL = "Hide data table";
export const TABLE_REGION_LABEL = "Chart data";
