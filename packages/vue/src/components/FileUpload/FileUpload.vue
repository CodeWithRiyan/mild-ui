<!-- packages/vue/src/components/FileUpload/FileUpload.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { formatFileSize, validateFiles } from "@mild-ui/primitives/file-upload";
import { cn } from "../../utils/cn";
import { createFileItem, DEFAULT_FILE_LABELS } from "../../utils/file-upload";
import { useControllableState } from "../../composables/useControllableState";
import { useId } from "../../composables/useId";
import FileUploadList from "./FileUploadList.vue";
import type { FileUploadItem, FileUploadProps, FileUploadRejection } from "../../types/file-upload";

// Pick files with a button or by dropping them on the area; the button works without any drag and
// drop. Files are checked against `accept`, `maxSize` and `maxFiles`; the ones that pass go to
// `files-accepted` and into the list, the others are reported and announced. Per-file progress
// comes from you: update an item's `status` and `progress` and it renders a progress bar.
const NO_ITEMS: FileUploadItem[] = [];

const props = withDefaults(defineProps<FileUploadProps>(), {
  items: undefined,
  defaultItems: undefined,
  accept: undefined,
  maxSize: undefined,
  maxFiles: undefined,
  multiple: true,
  locale: undefined,
  labels: undefined,
  error: undefined,
  size: "md",
  invalid: false,
  disabled: false,
  name: undefined,
  id: undefined,
  required: false,
});

const emit = defineEmits<{
  /** `v-model:items`: the files shown. */
  (e: "update:items", items: FileUploadItem[]): void;
  /** The picked files that passed validation. Upload them here. */
  (e: "files-accepted", files: File[], items: FileUploadItem[]): void;
  /** The files that failed `accept`, `maxSize` or `maxFiles`. */
  (e: "files-rejected", rejections: FileUploadRejection[]): void;
  /** The remove button of an item was pressed (cancel its upload here). */
  (e: "remove", item: FileUploadItem): void;
}>();

const text = computed(() => ({ ...DEFAULT_FILE_LABELS, ...props.labels }));
const list = useControllableState<FileUploadItem[]>(
  () => props.items,
  props.defaultItems ?? NO_ITEMS,
  (items) => emit("update:items", items),
);
const messages = ref<string[]>([]);
const dragging = ref(false);
const input = ref<HTMLInputElement | null>(null);
const generatedId = useId();
const inputId = computed(() => props.id ?? generatedId);
const rule = computed(() => ({
  accept: props.accept,
  maxSize: props.maxSize,
  maxFiles: props.maxFiles,
}));

const constraints = computed(() => {
  const parts: string[] = [];
  if (props.accept) parts.push(props.accept.split(",").join(", "));
  if (props.maxSize !== undefined) {
    parts.push(`up to ${formatFileSize(props.maxSize, props.locale)}`);
  }
  if (props.maxFiles !== undefined) parts.push(`${props.maxFiles} files at most`);
  return parts.join(" · ");
});
const hasProblem = computed(
  () => props.invalid || Boolean(props.error) || messages.value.length > 0,
);

function receive(picked: File[]): void {
  const held = list.state.value;
  // A single-file field replaces its file, so the old one does not count against the limit.
  const result = validateFiles(
    picked,
    { ...rule.value, multiple: props.multiple },
    props.multiple ? held.length : 0,
  );
  const added = result.accepted.map(createFileItem);
  messages.value = result.rejected.map((rejection) => text.value.rejection(rejection, rule.value));
  if (result.rejected.length > 0) emit("files-rejected", result.rejected);
  if (added.length === 0) return;
  list.set(props.multiple ? [...held, ...added] : added);
  emit("files-accepted", result.accepted, added);
}

function openFileDialog(): void {
  input.value?.click();
}
function handleChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  receive([...(target.files ?? [])]);
  // Picking the same file again must fire a change event.
  target.value = "";
}
function handleDragOver(event: DragEvent): void {
  if (props.disabled) return;
  event.preventDefault();
  dragging.value = true;
}
function handleDrop(event: DragEvent): void {
  event.preventDefault();
  dragging.value = false;
  if (!props.disabled) receive([...(event.dataTransfer?.files ?? [])]);
}
function handleRemove(item: FileUploadItem): void {
  messages.value = [];
  list.set(list.state.value.filter((candidate) => candidate.id !== item.id));
  emit("remove", item);
}
</script>

<template>
  <div
    :class="
      cn(
        'mild-file-upload',
        `mild-file-upload--${size}`,
        dragging && 'mild-file-upload--dragging',
        disabled && 'mild-file-upload--disabled',
        hasProblem && 'mild-file-upload--invalid',
      )
    "
  >
    <div
      class="mild-file-upload__dropzone"
      @dragover="handleDragOver"
      @dragleave="dragging = false"
      @drop="handleDrop"
    >
      <input
        :id="inputId"
        ref="input"
        type="file"
        hidden
        :name="name"
        :accept="accept"
        :multiple="multiple"
        :required="(required && list.state.value.length === 0) || undefined"
        :disabled="disabled"
        @change="handleChange"
      />
      <span class="mild-file-upload__hint">{{ text.dropHint }}</span>
      <button
        type="button"
        class="mild-file-upload__button"
        :disabled="disabled"
        :aria-describedby="constraints ? `${inputId}-constraints` : undefined"
        @click="openFileDialog"
      >
        {{ text.browse }}
      </button>
      <span v-if="constraints" :id="`${inputId}-constraints`" class="mild-file-upload__constraints">
        {{ constraints }}
      </span>
    </div>
    <div role="alert" class="mild-file-upload__errors">
      <p v-if="error" class="mild-file-upload__error">{{ error }}</p>
      <p v-for="message in messages" :key="message" class="mild-file-upload__error">
        {{ message }}
      </p>
    </div>
    <p v-if="list.state.value.length === 0" class="mild-file-upload__empty">{{ text.empty }}</p>
    <FileUploadList
      v-else
      :items="list.state.value"
      :labels="text"
      :locale="locale"
      :disabled="disabled"
      @remove="handleRemove"
    />
  </div>
</template>
