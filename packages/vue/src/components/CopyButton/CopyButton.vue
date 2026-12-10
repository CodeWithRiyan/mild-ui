<!-- packages/vue/src/components/CopyButton/CopyButton.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  createCopyButton,
  type ClipboardError,
  type CopyStatus,
} from "@mild-ui/primitives/clipboard";
import { useMachine } from "../../composables/useMachine";
import { CheckIcon, CopyIcon } from "../icons";
import type { CopyButtonProps } from "../../types/composite";

// Copies `value` to the clipboard when pressed (`@mild-ui/primitives/clipboard`). A polite live
// region (`role="status"`) then says "Copied" (`copy` is emitted) for `resetAfter` ms; if the
// clipboard is not available (an http page) or the browser blocks it, it says so and how to copy
// by hand (`error` is emitted), and stays until the next try. Attributes go to the button.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<CopyButtonProps>(), {
  label: "Copy",
  copiedLabel: "Copied",
  resetAfter: 2000,
  size: "md",
  ui: undefined,
});

const emit = defineEmits<{
  /** The text is on the clipboard. */
  (e: "copy", value: string): void;
  /** The clipboard is missing or blocked (the message is shown too). */
  (e: "error", error: ClipboardError): void;
}>();

const button = ref<HTMLButtonElement | null>(null);
const status = ref<CopyStatus>("idle");
const error = ref<ClipboardError | null>(null);

useMachine(
  button,
  (element, options) => createCopyButton({ button: element, ...options }),
  () => ({
    getText: () => props.value,
    resetAfter: props.resetAfter,
    onStatusChange: (next: CopyStatus, failure: ClipboardError | null) => {
      status.value = next;
      error.value = failure;
      if (next === "copied") emit("copy", props.value);
      if (next === "error" && failure) emit("error", failure);
    },
  }),
  undefined,
  () => props.resetAfter,
);

const statusText = computed(() =>
  status.value === "copied"
    ? props.copiedLabel
    : status.value === "error"
      ? (error.value?.message ?? "")
      : "",
);
</script>

<template>
  <span :class="['mild-copy-button', `mild-copy-button--${size}`, ui?.root]">
    <button
      ref="button"
      type="button"
      :data-state="status"
      v-bind="$attrs"
      class="mild-copy-button__button"
    >
      <CheckIcon v-if="status === 'copied'" />
      <CopyIcon v-else />
      <span class="mild-copy-button__label"
        ><slot>{{ label }}</slot></span
      >
    </button>
    <span
      role="status"
      aria-live="polite"
      :data-state="status"
      :class="['mild-copy-button__status', ui?.status]"
      >{{ statusText }}</span
    >
  </span>
</template>
