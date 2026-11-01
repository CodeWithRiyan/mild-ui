<!-- packages/vue/src/components/TagsInput/TagsInput.vue -->
<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import {
  addTokens,
  removeTokenAt,
  splitTokens,
  tagsKeyAction,
  type TokenRejection,
} from "@mild-ui/primitives/tags";
import { cn } from "../../utils/cn";
import { formatTagsAnnouncement } from "../../utils/tags-input";
import { useControllableState } from "../../composables/useControllableState";
import { Tag } from "../Tag";
import type { TagsInputEvent, TagsInputProps } from "../../types/tags-input";

// Free-text tags. Enter or a separator key turns the typed text into a tag, Backspace in the empty
// field removes the last one, and pasted text is split into tags. Duplicates, a `max` and a
// `validate` function refuse tags, and each change is announced.
// `class` and `style` go on the field; every other attribute (aria-label, ...) on the input.
defineOptions({ inheritAttrs: false });

const PASTE_SEPARATORS = ["\n", "\t"];
const NO_TAGS: string[] = [];

const props = withDefaults(defineProps<TagsInputProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  separators: () => [","],
  max: undefined,
  allowDuplicates: false,
  validate: undefined,
  addOnBlur: false,
  formatAnnouncement: formatTagsAnnouncement,
  removeLabel: "Remove",
  size: "md",
  invalid: false,
  disabled: false,
  readOnly: false,
  placeholder: undefined,
  name: undefined,
  id: undefined,
  required: false,
});

const emit = defineEmits<{
  /** `v-model`: the tags. */
  (e: "update:modelValue", value: string[]): void;
  /** Tags that were refused (duplicate, over `max`, or failed `validate`). */
  (e: "reject", rejections: TokenRejection[]): void;
}>();

const attrs = useAttrs();
const fieldAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style")),
);

const tags = useControllableState<string[]>(
  () => props.modelValue,
  props.defaultValue ?? NO_TAGS,
  (value) => emit("update:modelValue", value),
);
const text = ref("");
const announcement = ref("");
const input = ref<HTMLInputElement | null>(null);
const editable = computed(() => !props.disabled && !props.readOnly);

const announce = (event: TagsInputEvent): void => {
  announcement.value = props.formatAnnouncement(event);
};

function commit(tokens: string[]): boolean {
  const current = tags.state.value;
  const result = addTokens(current, tokens, {
    max: props.max,
    allowDuplicates: props.allowDuplicates,
    validate: props.validate,
  });
  for (const token of result.values.slice(current.length)) announce({ type: "added", token });
  const [first] = result.rejected;
  if (first) {
    announce({ type: "rejected", token: first.token, reason: first.reason });
    emit("reject", result.rejected);
  }
  if (result.values.length > current.length) tags.set(result.values);
  return result.rejected.length === 0;
}

function removeAt(index: number): void {
  const token = tags.state.value[index];
  if (token === undefined) return;
  tags.set(removeTokenAt(tags.state.value, index));
  announce({ type: "removed", token });
}

function handleKeydown(event: KeyboardEvent): void {
  if (!editable.value) return;
  const action = tagsKeyAction(
    {
      key: event.key,
      text: text.value,
      hasTokens: tags.state.value.length > 0,
      isComposing: event.isComposing,
    },
    props.separators,
  );
  if (action === "commit") {
    event.preventDefault();
    if (commit([text.value])) text.value = "";
  } else if (action === "remove-last") {
    event.preventDefault();
    removeAt(tags.state.value.length - 1);
  }
}

function handlePaste(event: ClipboardEvent): void {
  if (!editable.value) return;
  const pasted = event.clipboardData?.getData("text") ?? "";
  const tokens = splitTokens(pasted, [...props.separators, ...PASTE_SEPARATORS]);
  if (tokens.length < 2) return;
  event.preventDefault();
  commit(tokens);
}

function handleBlur(): void {
  if (props.addOnBlur && editable.value && text.value.trim() !== "" && commit([text.value])) {
    text.value = "";
  }
}

function focusInput(event: MouseEvent): void {
  if (event.target !== event.currentTarget) return;
  event.preventDefault();
  input.value?.focus();
}

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <div
    :class="
      cn(
        'mild-tags-input',
        `mild-tags-input--${size}`,
        invalid && 'mild-tags-input--invalid',
        disabled && 'mild-tags-input--disabled',
        fieldAttrs.class as string,
      )
    "
    :style="fieldAttrs.style as string"
    @mousedown="focusInput"
  >
    <Tag
      v-for="(tag, index) in tags.state.value"
      :key="`${tag}-${index}`"
      size="sm"
      :disabled="disabled"
      :closable="editable"
      :close-label="removeLabel"
      @close="removeAt(index)"
    >
      {{ tag }}
    </Tag>
    <input
      v-bind="inputAttrs"
      :id="id"
      ref="input"
      v-model="text"
      type="text"
      class="mild-tags-input__input"
      autocomplete="off"
      :disabled="disabled"
      :readonly="readOnly"
      :required="(required && tags.state.value.length === 0) || undefined"
      :placeholder="tags.state.value.length === 0 ? placeholder : undefined"
      :aria-invalid="invalid || undefined"
      @keydown="handleKeydown"
      @paste="handlePaste"
      @blur="handleBlur"
    />
    <template v-if="name">
      <input
        v-for="(tag, index) in tags.state.value"
        :key="`${tag}-${index}`"
        type="hidden"
        :name="name"
        :value="tag"
      />
    </template>
  </div>
  <span role="status" aria-live="polite" class="mild-tags-input__announcer">
    {{ announcement }}
  </span>
</template>
