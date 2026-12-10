// packages/vue/src/components/icons.ts
// Default glyphs for components that take an icon through a slot. Each is a plain inline SVG so
// the package has no icon dependency; pass your own slot content to replace them. Each is marked
// pure, so a bundler keeps only the icons a component actually uses.
import { h, type FunctionalComponent, type SVGAttributes } from "vue";

type IconProps = SVGAttributes;

const BASE: SVGAttributes = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
  focusable: "false",
};

function icon(name: string, paths: () => ReturnType<typeof h>[]): FunctionalComponent<IconProps> {
  const component: FunctionalComponent<IconProps> = (props) =>
    h("svg", { ...BASE, ...props }, paths());
  component.displayName = name;
  return component;
}

export const CheckIcon = /* @__PURE__ */ icon("CheckIcon", () => [
  h("path", { d: "M20 6 9 17l-5-5" }),
]);

export const MinusIcon = /* @__PURE__ */ icon("MinusIcon", () => [h("path", { d: "M5 12h14" })]);

export const DotIcon = /* @__PURE__ */ icon("DotIcon", () => [
  h("circle", { cx: 12, cy: 12, r: 5, fill: "currentColor", stroke: "none" }),
]);

export const ChevronDownIcon = /* @__PURE__ */ icon("ChevronDownIcon", () => [
  h("path", { d: "m6 9 6 6 6-6" }),
]);

export const ChevronRightIcon = /* @__PURE__ */ icon("ChevronRightIcon", () => [
  h("path", { d: "m9 6 6 6-6 6" }),
]);

export const ChevronUpIcon = /* @__PURE__ */ icon("ChevronUpIcon", () => [
  h("path", { d: "m18 15-6-6-6 6" }),
]);

export const StarIcon = /* @__PURE__ */ icon("StarIcon", () => [
  h("path", {
    d: "m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z",
  }),
]);

export const EyeIcon = /* @__PURE__ */ icon("EyeIcon", () => [
  h("path", { d: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" }),
  h("circle", { cx: 12, cy: 12, r: 3 }),
]);

export const EyeOffIcon = /* @__PURE__ */ icon("EyeOffIcon", () => [
  h("path", { d: "M9.9 4.2A10.9 10.9 0 0 1 12 4c6.5 0 10 8 10 8a18 18 0 0 1-2.2 3.2" }),
  h("path", { d: "M6.6 6.6C3.6 8.6 2 12 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6" }),
  h("path", { d: "M14.1 14.1a3 3 0 1 1-4.2-4.2" }),
  h("path", { d: "m2 2 20 20" }),
]);

export const XIcon = /* @__PURE__ */ icon("XIcon", () => [
  h("path", { d: "M18 6 6 18" }),
  h("path", { d: "m6 6 12 12" }),
]);

export const InfoIcon = /* @__PURE__ */ icon("InfoIcon", () => [
  h("circle", { cx: 12, cy: 12, r: 10 }),
  h("path", { d: "M12 16v-4" }),
  h("path", { d: "M12 8h.01" }),
]);

export const CheckCircleIcon = /* @__PURE__ */ icon("CheckCircleIcon", () => [
  h("circle", { cx: 12, cy: 12, r: 10 }),
  h("path", { d: "m9 12 2 2 4-4" }),
]);

export const AlertTriangleIcon = /* @__PURE__ */ icon("AlertTriangleIcon", () => [
  h("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }),
  h("path", { d: "M12 9v4" }),
  h("path", { d: "M12 17h.01" }),
]);

export const XCircleIcon = /* @__PURE__ */ icon("XCircleIcon", () => [
  h("circle", { cx: 12, cy: 12, r: 10 }),
  h("path", { d: "m15 9-6 6" }),
  h("path", { d: "m9 9 6 6" }),
]);

/** The default glyph for a status (alerts, toasts). */
export const StatusIcon: FunctionalComponent<
  IconProps & { status: "info" | "success" | "warning" | "error" }
> = ({ status, ...props }) => {
  switch (status) {
    case "success":
      return h(CheckCircleIcon, props);
    case "warning":
      return h(AlertTriangleIcon, props);
    case "error":
      return h(XCircleIcon, props);
    default:
      return h(InfoIcon, props);
  }
};
StatusIcon.props = ["status"];

export const UserIcon = /* @__PURE__ */ icon("UserIcon", () => [
  h("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }),
  h("circle", { cx: 12, cy: 7, r: 4 }),
]);

export const ImageIcon = /* @__PURE__ */ icon("ImageIcon", () => [
  h("rect", { width: 18, height: 18, x: 3, y: 3, rx: 2, ry: 2 }),
  h("circle", { cx: 9, cy: 9, r: 2 }),
  h("path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }),
]);

export const ArrowUpIcon = /* @__PURE__ */ icon("ArrowUpIcon", () => [
  h("path", { d: "m5 12 7-7 7 7" }),
  h("path", { d: "M12 19V5" }),
]);

export const ArrowDownIcon = /* @__PURE__ */ icon("ArrowDownIcon", () => [
  h("path", { d: "M12 5v14" }),
  h("path", { d: "m19 12-7 7-7-7" }),
]);

export const ChevronLeftIcon = /* @__PURE__ */ icon("ChevronLeftIcon", () => [
  h("path", { d: "m15 18-6-6 6-6" }),
]);

export const CalendarIcon = /* @__PURE__ */ icon("CalendarIcon", () => [
  h("rect", { x: 3, y: 4, width: 18, height: 18, rx: 2 }),
  h("path", { d: "M16 2v4M8 2v4M3 10h18" }),
]);

export const ClockIcon = /* @__PURE__ */ icon("ClockIcon", () => [
  h("circle", { cx: 12, cy: 12, r: 9 }),
  h("path", { d: "M12 7v5l3 2" }),
]);

export const CopyIcon = /* @__PURE__ */ icon("CopyIcon", () => [
  h("rect", { x: 9, y: 9, width: 12, height: 12, rx: 2 }),
  h("path", { d: "M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" }),
]);

export const SearchIcon = /* @__PURE__ */ icon("SearchIcon", () => [
  h("circle", { cx: 11, cy: 11, r: 7 }),
  h("path", { d: "m20 20-3.5-3.5" }),
]);

export const UploadIcon = /* @__PURE__ */ icon("UploadIcon", () => [
  h("path", { d: "M12 15V3" }),
  h("path", { d: "m7 8 5-5 5 5" }),
  h("path", { d: "M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" }),
]);
