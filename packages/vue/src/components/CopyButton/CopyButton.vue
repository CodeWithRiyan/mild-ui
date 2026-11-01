<!-- packages/vue/src/components/CopyButton/CopyButton.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { cn } from "../../utils/cn";
import { useCopier } from "../../composables/useCopier";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { CheckIcon, CopyIcon, XIcon } from "../icons";
import type { CopyButtonProps } from "../../types/copy-button";

// Copies a string. Copying and the timed confirmation come from `@mild-ui/primitives/copy`; this
// component renders a Button (default slot given) or an IconButton and announces the result.
// Attributes go on the button, not on the live region next to it.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CopyButtonProps>(), {
  label: "Copy",
  copiedLabel: "Copied",
  errorLabel: "Copy failed",
  resetDelay: undefined,
  variant: "outline",
  size: "md",
  disabled: undefined,
});

const emit = defineEmits<{
  /** The text was copied. */
  (e: "copied", value: string): void;
  /** The clipboard refused the text. */
  (e: "copyError", error: Error): void;
  (e: "click", event: MouseEvent): void;
}>();

const slots = defineSlots<{
  /** Visible text. Without it the button shows only the icon and `label` is its name. */
  default?: () => unknown;
}>();

const { status, copy } = useCopier({
  resetDelay: () => props.resetDelay,
  onCopy: (value) => emit("copied", value),
  onError: (error) => emit("copyError", error),
});

const icon = computed(() =>
  status.value === "copied" ? CheckIcon : status.value === "error" ? XIcon : CopyIcon,
);
const announcement = computed(() => {
  if (status.value === "copied") return props.copiedLabel;
  return status.value === "error" ? props.errorLabel : "";
});
const classes = computed(() => cn("mild-copy-button", `mild-copy-button--${status.value}`));

function onClick(event: MouseEvent): void {
  emit("click", event);
  if (!event.defaultPrevented) void copy(props.value);
}
</script>

<template>
  <IconButton
    v-if="!slots.default"
    v-bind="$attrs"
    :label="label"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :class="classes"
    :data-status="status"
    @click="onClick"
  >
    <component :is="icon" />
  </IconButton>
  <Button
    v-else
    v-bind="$attrs"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :class="classes"
    :data-status="status"
    @click="onClick"
  >
    <template #leftIcon><component :is="icon" /></template>
    <slot v-if="status === 'idle'" />
    <template v-else>{{ announcement }}</template>
  </Button>
  <span role="status" aria-live="polite" class="mild-copy-button__status">{{ announcement }}</span>
</template>
