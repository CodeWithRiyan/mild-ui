<!-- packages/vue/src/components/DataTable/DataTable.vue -->
<script setup lang="ts" generic="Row extends Record<string, unknown>">
import { computed, ref } from "vue";
import {
  computeVirtualWindow,
  keyScrollOffset,
  type VirtualWindow,
} from "@mild-ui/primitives/virtual-list";
import { useDataTable } from "../../composables/useDataTable";
import { cn } from "../../utils/cn";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Spinner } from "../Spinner";
import { ArrowUpIcon } from "../icons";
import Table from "../Table/Table.vue";
import TableBody from "../Table/TableBody.vue";
import TableCaption from "../Table/TableCaption.vue";
import TableCell from "../Table/TableCell.vue";
import TableHead from "../Table/TableHead.vue";
import TableHeader from "../Table/TableHeader.vue";
import TableRow from "../Table/TableRow.vue";
import DataTableResizer from "./DataTableResizer.vue";
import type {
  DataTableColumn,
  DataTableEntry,
  DataTableProps,
  DataTableSort,
} from "../../types/table";

// Attributes (class, style, aria-*) go on the <table>.
defineOptions({ inheritAttrs: false });

// Table rendered from `columns` and `rows`. Sortable columns get a button in their header and
// announce the direction through `aria-sort` and a live region (APG "Sortable Table");
// `selectable` adds a checkbox per row (and a select-all header); `resizable` adds a splitter
// (APG window splitter) to each header; `virtualized` renders only the rows in view, which keeps
// 10,000 rows fast. Sort, selection and column widths can each be controlled (`v-model:sort`,
// `v-model:selectedKeys`, `v-model:columnWidths`) or left to the component. For other markup,
// build on `useDataTable`.
//
// @beta
const props = withDefaults(defineProps<DataTableProps<Row>>(), {
  variant: "simple",
  size: "md",
  hoverable: false,
  stickyHeader: false,
  rowKey: undefined,
  caption: undefined,
  sort: undefined,
  defaultSort: null,
  selectable: false,
  selectedKeys: undefined,
  defaultSelectedKeys: () => [],
  columnWidths: undefined,
  defaultColumnWidths: () => ({}),
  resizable: false,
  resizeLabel: (header: string) => `Resize ${header} column`,
  virtualized: false,
  rowHeight: 44,
  height: 400,
  overscan: 4,
  selectionLabel: undefined,
  selectAllLabel: "Select all rows",
  emptyMessage: "No data",
  loading: false,
  loadingMessage: "Loading...",
  error: false,
  errorMessage: "Something went wrong",
  retryLabel: "Try again",
  onRetry: undefined,
  sortAnnouncement: undefined,
  dir: "ltr",
  renderCell: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model:sort` */
  (e: "update:sort", sort: DataTableSort): void;
  /** `v-model:selectedKeys` */
  (e: "update:selectedKeys", keys: string[]): void;
  /** `v-model:columnWidths` */
  (e: "update:columnWidths", widths: Record<string, number>): void;
}>();

defineSlots<{
  /** Custom cell content; receives `{ row, column, index, value }`. */
  cell?: (scope: {
    row: Row;
    column: DataTableColumn<Row>;
    index: number;
    value: unknown;
  }) => unknown;
  /** Replaces the empty message. */
  empty?: () => unknown;
  /** Replaces the loading spinner. */
  loading?: () => unknown;
  /** Replaces the error message and retry button. */
  error?: () => unknown;
}>();

const table = useDataTable<Row>(() => ({
  columns: props.columns,
  rows: props.rows,
  rowKey: props.rowKey,
  sort: props.sort,
  defaultSort: props.defaultSort,
  onSortChange: (next) => emit("update:sort", next),
  selectedKeys: props.selectedKeys,
  defaultSelectedKeys: props.defaultSelectedKeys,
  onSelectionChange: (next) => emit("update:selectedKeys", next),
  columnWidths: props.columnWidths,
  defaultColumnWidths: props.defaultColumnWidths,
  onColumnWidthsChange: (next) => emit("update:columnWidths", next),
  dir: props.dir,
  sortAnnouncement: props.sortAnnouncement,
}));

const scrollOffset = ref(0);
const columnCount = computed(() => props.columns.length + (props.selectable ? 1 : 0));
const windowed = computed<VirtualWindow | null>(() =>
  props.virtualized
    ? computeVirtualWindow({
        count: table.entries.value.length,
        itemSize: props.rowHeight,
        viewportSize: props.height,
        scrollOffset: scrollOffset.value,
        overscan: props.overscan,
      })
    : null,
);
const shown = computed<DataTableEntry<Row>[]>(() =>
  windowed.value
    ? table.entries.value.slice(windowed.value.start, windowed.value.end)
    : table.entries.value,
);
const tableWidth = computed(() =>
  props.resizable
    ? props.columns.reduce((sum, column) => sum + table.columnWidth(column), 0)
    : undefined,
);

function onScroll(event: Event): void {
  scrollOffset.value = (event.currentTarget as HTMLElement).scrollTop;
}

function onViewportKeydown(event: KeyboardEvent): void {
  if (event.target !== event.currentTarget) return;
  const next = keyScrollOffset(event.key, {
    count: table.entries.value.length,
    itemSize: props.rowHeight,
    viewportSize: props.height,
    scrollOffset: scrollOffset.value,
  });
  if (next === null) return;
  event.preventDefault();
  (event.currentTarget as HTMLElement).scrollTop = next;
  scrollOffset.value = next;
}

function rowLabel(row: Row, index: number): string {
  return props.selectionLabel ? props.selectionLabel(row, index) : `Select row ${index + 1}`;
}

function cellValue(row: Row, column: DataTableColumn<Row>): string {
  const value = row[column.key];
  return value === undefined || value === null ? "" : String(value);
}

function headWidth(column: DataTableColumn<Row>): { width: string } | undefined {
  if (props.resizable) return { width: `${table.columnWidth(column)}px` };
  return column.width ? { width: column.width } : undefined;
}
</script>

<template>
  <div
    :class="cn('mild-data-table', resizable && 'mild-data-table--resizable')"
    :aria-busy="loading || undefined"
  >
    <div
      v-bind="
        virtualized
          ? {
              class: 'mild-data-table__viewport',
              style: { height: `${height}px` },
              tabindex: 0,
              role: 'region',
              'aria-label': caption ?? 'Table',
              onScroll,
              onKeydown: onViewportKeydown,
            }
          : {}
      "
    >
      <Table
        :variant="variant"
        :size="size"
        :hoverable="hoverable"
        :sticky-header="virtualized ? false : stickyHeader"
        :class="virtualized && 'mild-table--sticky-header'"
        :ui="{ container: cn(ui?.container, virtualized && 'mild-data-table__container') }"
        :aria-rowcount="virtualized ? table.entries.value.length + 1 : undefined"
        :style="tableWidth ? { width: `${tableWidth}px` } : undefined"
        v-bind="$attrs"
      >
        <TableCaption v-if="caption">{{ caption }}</TableCaption>
        <TableHeader>
          <TableRow :class="ui?.row">
            <TableHead v-if="selectable" :class="cn('mild-table__selection', ui?.head)">
              <Checkbox
                :aria-label="selectAllLabel"
                :model-value="
                  table.allSelected.value
                    ? true
                    : table.someSelected.value
                      ? 'indeterminate'
                      : false
                "
                :disabled="table.keys.value.length === 0"
                @change="table.toggleAll($event === true)"
              />
            </TableHead>
            <TableHead
              v-for="column in columns"
              :key="column.key"
              :align="column.align"
              :numeric="column.numeric"
              :sort="
                column.sortable
                  ? table.sort.value?.key === column.key
                    ? table.sort.value.direction
                    : 'none'
                  : undefined
              "
              :style="headWidth(column)"
              :class="
                cn(
                  ui?.head,
                  resizable && column.resizable !== false && 'mild-table__head--resizable',
                )
              "
            >
              <button
                v-if="column.sortable"
                type="button"
                class="mild-table__sort"
                @click="table.requestSort(column.key)"
              >
                {{ column.header }}
                <span
                  class="mild-table__sort-icon"
                  :data-direction="
                    table.sort.value?.key === column.key ? table.sort.value.direction : 'none'
                  "
                  aria-hidden="true"
                >
                  <ArrowUpIcon />
                </span>
              </button>
              <template v-else>{{ column.header }}</template>
              <DataTableResizer
                v-if="resizable && column.resizable !== false"
                :column="column"
                :table="table"
                :label="resizeLabel(column.header)"
                :dir="dir"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="loading">
            <TableCell :colspan="columnCount" class="mild-data-table__empty">
              <slot name="loading"><Spinner size="sm" :label="loadingMessage" /></slot>
            </TableCell>
          </TableRow>
          <TableRow v-else-if="error">
            <TableCell :colspan="columnCount" class="mild-data-table__empty">
              <slot name="error">
                <div role="alert" class="mild-data-table__error">
                  <span>{{ errorMessage }}</span>
                  <Button v-if="onRetry" size="sm" variant="outline" @click="onRetry">
                    {{ retryLabel }}
                  </Button>
                </div>
              </slot>
            </TableCell>
          </TableRow>
          <TableRow v-else-if="table.entries.value.length === 0">
            <TableCell :colspan="columnCount" class="mild-data-table__empty">
              <slot name="empty">{{ emptyMessage }}</slot>
            </TableCell>
          </TableRow>
          <template v-else>
            <tr
              v-if="windowed && windowed.before > 0"
              aria-hidden="true"
              class="mild-data-table__spacer"
              :style="{ height: `${windowed.before}px` }"
            >
              <td :colspan="columnCount" />
            </tr>
            <TableRow
              v-for="(entry, offset) in shown"
              :key="entry.key"
              :selected="selectable ? table.isSelected(entry.key) : undefined"
              :class="ui?.row"
              :aria-rowindex="windowed ? windowed.start + offset + 2 : undefined"
              :style="windowed ? { height: `${rowHeight}px` } : undefined"
            >
              <TableCell v-if="selectable" :class="cn('mild-table__selection', ui?.cell)">
                <Checkbox
                  :aria-label="rowLabel(entry.row, entry.index)"
                  :model-value="table.isSelected(entry.key)"
                  @change="table.toggleRow(entry.key, $event === true)"
                />
              </TableCell>
              <TableCell
                v-for="column in columns"
                :key="column.key"
                :align="column.align"
                :numeric="column.numeric"
                :class="ui?.cell"
              >
                <slot
                  name="cell"
                  :row="entry.row"
                  :column="column"
                  :index="entry.index"
                  :value="entry.row[column.key]"
                >
                  <template v-if="renderCell">
                    <component :is="() => renderCell!(entry.row, column, entry.index)" />
                  </template>
                  <template v-else>{{ cellValue(entry.row, column) }}</template>
                </slot>
              </TableCell>
            </TableRow>
            <tr
              v-if="windowed && windowed.after > 0"
              aria-hidden="true"
              class="mild-data-table__spacer"
              :style="{ height: `${windowed.after}px` }"
            >
              <td :colspan="columnCount" />
            </tr>
          </template>
        </TableBody>
      </Table>
    </div>
    <div aria-live="polite" aria-atomic="true" class="mild-data-table__live">
      {{ table.announcement.value }}
    </div>
  </div>
</template>
