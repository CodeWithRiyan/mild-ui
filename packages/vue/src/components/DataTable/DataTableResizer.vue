<!-- packages/vue/src/components/DataTable/DataTableResizer.vue -->
<script setup lang="ts" generic="Row">
import { columnWidthRange } from "@mild-ui/primitives/data-table";
import type { DataTableColumn, UseDataTableResult } from "../../types/table";

// A window splitter on the edge of a header cell: drag it, or use Arrow, Home and End.
const props = defineProps<{
  column: DataTableColumn<Row>;
  table: UseDataTableResult<Row>;
  label: string;
  dir: "ltr" | "rtl";
}>();

let drag: { startX: number; startWidth: number } | null = null;

function onKeydown(event: KeyboardEvent): void {
  if (props.table.resizeColumnByKey(props.column, event.key)) event.preventDefault();
}

function onPointerdown(event: PointerEvent): void {
  drag = { startX: event.clientX, startWidth: props.table.columnWidth(props.column) };
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
}

function onPointermove(event: PointerEvent): void {
  if (!drag) return;
  const sign = props.dir === "rtl" ? -1 : 1;
  props.table.resizeColumn(props.column, drag.startWidth + (event.clientX - drag.startX) * sign);
}

function endDrag(): void {
  drag = null;
}
</script>

<template>
  <span
    role="separator"
    aria-orientation="vertical"
    :aria-label="label"
    :aria-valuenow="table.columnWidth(column)"
    :aria-valuemin="columnWidthRange(column).min"
    :aria-valuemax="columnWidthRange(column).max"
    tabindex="0"
    class="mild-data-table__resizer"
    @keydown="onKeydown"
    @pointerdown="onPointerdown"
    @pointermove="onPointermove"
    @pointerup="endDrag"
    @pointercancel="endDrag"
  />
</template>
