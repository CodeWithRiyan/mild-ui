<!-- packages/vue/src/components/DatePicker/PickerShell.vue -->
<script setup lang="ts">
// The trigger and popup shared by DatePicker, DateRangePicker and DateTimePicker: a button that
// opens a dialog anchored below it (APG date picker dialog), a hidden input for forms, an optional
// clear button, focus handling and dismissal. The pickers fill the popup with their own content.
import { computed, ref, watch } from "vue";
import { initialFocusTarget, type CalendarLabels } from "@mild-ui/primitives/calendar";
import { useId } from "../../composables/useId";
import { usePickerLayer } from "../../composables/usePickerLayer";
import { datePickerTriggerVariants } from "../../utils/calendar";
import Portal from "../Portal/Portal.vue";
import { CalendarIcon, ClockIcon, XIcon } from "../icons";
import type { Size } from "../../types/common";

const props = withDefaults(
  defineProps<{
    labels: CalendarLabels;
    /** Text for the picked value, or `null` while nothing is picked. */
    display: string | null;
    /** Value submitted through the hidden input. */
    hiddenValue: string;
    clearable?: boolean;
    icon?: "calendar" | "clock";
    size?: Size;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    name?: string;
    ariaLabel?: string;
    ariaLabelledby?: string;
    ariaDescribedby?: string;
    open?: boolean;
    defaultOpen?: boolean;
    triggerClass?: string;
  }>(),
  {
    clearable: false,
    icon: "calendar",
    size: "md",
    placeholder: undefined,
    disabled: false,
    invalid: false,
    name: undefined,
    ariaLabel: undefined,
    ariaLabelledby: undefined,
    ariaDescribedby: undefined,
    open: undefined,
    defaultOpen: false,
    triggerClass: undefined,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "clear"): void;
}>();

const panelId = useId("mild-date-picker-panel");
const valueId = useId("mild-date-picker-value");
const internalOpen = ref(props.defaultOpen);
const isOpen = computed(() => props.open ?? internalOpen.value);
const trigger = ref<HTMLButtonElement | null>(null);
const panel = ref<HTMLDivElement | null>(null);

function setOpen(next: boolean): void {
  if (props.open === undefined) internalOpen.value = next;
  emit("update:open", next);
}

function close(restoreFocus = true): void {
  setOpen(false);
  if (restoreFocus) trigger.value?.focus();
}

usePickerLayer(
  () => (isOpen.value ? trigger.value : null),
  () => (isOpen.value ? panel.value : null),
  (reason) => close(reason === "escape"),
);

watch(
  panel,
  (element) => {
    if (element) initialFocusTarget(element)?.focus();
  },
  { flush: "post" },
);

const shown = computed(() => props.display ?? props.placeholder ?? props.labels.placeholder);
const triggerName = computed(() =>
  props.ariaLabel ? `${props.ariaLabel}, ${shown.value}` : undefined,
);
const triggerLabelledby = computed(() =>
  props.ariaLabelledby && !props.ariaLabel ? `${props.ariaLabelledby} ${valueId}` : undefined,
);
const dialogName = computed(() => props.ariaLabel ?? props.labels.chooseDate);

function clear(): void {
  emit("clear");
  trigger.value?.focus();
}
</script>

<template>
  <div class="mild-date-picker">
    <button
      ref="trigger"
      type="button"
      :class="
        datePickerTriggerVariants({
          size,
          open: isOpen,
          invalid,
          disabled,
          className: triggerClass,
        })
      "
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? panelId : undefined"
      :data-invalid="invalid ? '' : undefined"
      :aria-describedby="ariaDescribedby"
      :aria-label="triggerName"
      :aria-labelledby="triggerLabelledby"
      @click="isOpen ? close() : setOpen(true)"
    >
      <span
        :id="valueId"
        :class="display ? 'mild-date-picker__value' : 'mild-date-picker__placeholder'"
      >
        {{ shown }}
      </span>
      <span class="mild-date-picker__icon" aria-hidden="true">
        <ClockIcon v-if="icon === 'clock'" />
        <CalendarIcon v-else />
      </span>
    </button>
    <button
      v-if="clearable && display && !disabled"
      type="button"
      class="mild-date-picker__clear"
      :aria-label="labels.clear"
      @click="clear"
    >
      <XIcon />
    </button>
    <input v-if="name" type="hidden" :name="name" :value="hiddenValue" />
    <Portal v-if="isOpen">
      <div
        :id="panelId"
        ref="panel"
        role="dialog"
        class="mild-date-picker__panel"
        :aria-label="dialogName"
      >
        <slot :close="close" />
      </div>
    </Portal>
  </div>
</template>
