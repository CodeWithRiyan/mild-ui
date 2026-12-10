<!-- packages/vue/src/components/TagsInput/TagsInput.vue -->
<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import { createTagsInput, mergeTags, type TagsInputInstance } from "@mild-ui/primitives/tags-input";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import Tag from "../Tag/Tag.vue";
import type { TagRejection, TagsInputProps } from "../../types/composite";

// Tags typed into a field (`v-model`, an array): Enter or a comma (`delimiter`) adds what was
// typed, Backspace in the empty input removes the last tag, pasting "a, b, c" adds three. A tag
// already there (any case, unless `allowDuplicates`), past `max`, or refused by `validate` is
// not added: `reject` is emitted and a polite status says why. Behaviour from
// `@mild-ui/primitives/tags-input`. Attributes go to the input.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TagsInputProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  delimiter: ",",
  allowDuplicates: false,
  max: undefined,
  validate: undefined,
  addOnBlur: false,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string[]): void;
  /** The tags that were not added, and why. */
  (e: "reject", rejections: TagRejection[]): void;
}>();

const attrs = useAttrs();
const state = useControllable<string[]>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const message = ref("");
const input = ref<HTMLInputElement | null>(null);

function add(incoming: string[]): void {
  const current = state.value.value;
  const { tags, rejected } = mergeTags(current, incoming, {
    allowDuplicates: props.allowDuplicates,
    max: props.max,
    validate: props.validate,
  });
  message.value = rejected.map((rejection) => rejection.message).join(" ");
  if (rejected.length > 0) emit("reject", rejected);
  if (tags.length !== current.length) state.set(tags);
}

function remove(index: number): void {
  message.value = "";
  state.set(state.value.value.filter((_, position) => position !== index));
}

useMachine(
  input,
  (element, options) => createTagsInput({ input: element, ...options }),
  () => ({
    delimiter: props.delimiter,
    addOnBlur: props.addOnBlur,
    disabled: props.disabled || props.readOnly,
    onAdd: add,
    onRemoveLast: () => {
      if (state.value.value.length > 0) remove(state.value.value.length - 1);
    },
  }),
  (instance: TagsInputInstance) => instance.setDisabled(props.disabled || props.readOnly),
  () => [props.delimiter, props.addOnBlur],
);

const label = computed(() => (attrs["aria-label"] as string | undefined) ?? "Tags");
</script>

<template>
  <div
    :class="['mild-tags-input', `mild-tags-input--${size}`, ui?.root]"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <div :class="['mild-tags-input__field', ui?.field]">
      <ul
        v-if="state.value.value.length > 0"
        :aria-label="label"
        :class="['mild-tags-input__tags', ui?.tags]"
      >
        <li v-for="(tag, index) in state.value.value" :key="`${tag}-${index}`">
          <Tag
            size="sm"
            closable
            :disabled="disabled || readOnly"
            :class="ui?.tag"
            @close="
              remove(index);
              input?.focus();
            "
            >{{ tag }}</Tag
          >
        </li>
      </ul>
      <input
        ref="input"
        type="text"
        autocomplete="off"
        :disabled="disabled"
        :readonly="readOnly"
        :aria-invalid="invalid ? 'true' : undefined"
        v-bind="$attrs"
        class="mild-tags-input__input"
      />
    </div>
    <p role="status" aria-live="polite" :class="['mild-tags-input__message', ui?.message]">
      {{ message }}
    </p>
    <template v-if="name !== undefined">
      <input
        v-for="(tag, index) in state.value.value"
        :key="`${tag}-${index}`"
        type="hidden"
        :name="name"
        :value="tag"
      />
    </template>
  </div>
</template>
