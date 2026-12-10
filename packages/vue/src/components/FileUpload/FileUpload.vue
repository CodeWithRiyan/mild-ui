<!-- packages/vue/src/components/FileUpload/FileUpload.vue -->
<script setup lang="ts">
import { computed, onMounted, onUpdated, ref } from "vue";
import {
  createDropZone,
  createFileList,
  describeAccept,
  formatBytes,
  validateFiles,
  type DropZoneInstance,
  type FileListInstance,
} from "@mild-ui/primitives/file-upload";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { useId } from "../../composables/useId";
import Progress from "../Progress/Progress.vue";
import { UploadIcon, XIcon } from "../icons";
import type { FileRejection, FileUploadProps } from "../../types/composite";

// Files to upload (`v-model`, an array of File): a drop zone (a group named by `label`) that
// takes dropped files, a "Choose files" button, the rules (`accept`, `maxSize`, `maxFiles`), and
// an alert listing the files that were not added and why (`reject` is emitted). The picked files
// are a list with their size and, from `progress` (by file name, 0-100), a progress bar
// (`role="progressbar"`). The list is one tab stop: the arrows move between files, Delete or
// Backspace removes the focused one and focus moves to the next (the last one gone, back to the
// button). Behaviour from `@mild-ui/primitives/file-upload`. Attributes go to the root.
const props = withDefaults(defineProps<FileUploadProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  accept: undefined,
  maxSize: undefined,
  maxFiles: undefined,
  multiple: true,
  progress: undefined,
  label: "Upload files",
  buttonLabel: "Choose files",
  hint: "Drag and drop files here, or",
  disabled: false,
  size: "md",
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", files: File[]): void;
  /** The files that were not added, and why (the messages are shown too). */
  (e: "reject", rejections: FileRejection[]): void;
}>();

const state = useControllable<File[]>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const rejections = ref<FileRejection[]>([]);
const zone = ref<HTMLDivElement | null>(null);
const list = ref<HTMLUListElement | null>(null);
const button = ref<HTMLButtonElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const baseId = useId();

let nextFileId = 0;
const fileIds = new WeakMap<File, number>();
/** A stable key per File object, so a file keeps its row while others are removed. */
const keyOf = (file: File) => {
  if (!fileIds.has(file)) fileIds.set(file, ++nextFileId);
  return fileIds.get(file)!;
};

const rules = computed(() => {
  const parts: string[] = [];
  if (props.accept) parts.push(describeAccept(props.accept));
  if (props.maxSize !== undefined) parts.push(`up to ${formatBytes(props.maxSize)}`);
  return parts.join(", ");
});

function add(files: File[]): void {
  const current = state.value.value;
  const picked = props.multiple ? files : files.slice(0, 1);
  const { accepted, rejected } = validateFiles(picked, {
    accept: props.accept,
    maxSize: props.maxSize,
    maxFiles: props.multiple ? props.maxFiles : 1,
    current: props.multiple ? current.length : 0,
  });
  rejections.value = rejected;
  if (rejected.length > 0) emit("reject", rejected);
  if (accepted.length > 0) state.set(props.multiple ? [...current, ...accepted] : accepted);
}

function remove(index: number): void {
  state.set(state.value.value.filter((_, position) => position !== index));
}

useMachine(
  zone,
  (element, options) => createDropZone({ element, input: input.value, ...options }),
  () => ({ disabled: props.disabled, onFiles: add }),
  (instance: DropZoneInstance) => instance.setDisabled(props.disabled),
);
const { instance: fileList } = useMachine(
  list,
  (element, options) => createFileList({ element, fallbackFocus: () => button.value, ...options }),
  () => ({ disabled: props.disabled, onRemove: remove }),
  (instance: FileListInstance) => instance.setDisabled(props.disabled),
);
// The tab stop and the focus after a removal, once the list is rendered (the sync above also
// runs right inside the primitive's callbacks, before the DOM is patched).
onMounted(() => fileList.value?.update());
onUpdated(() => fileList.value?.update());
</script>

<template>
  <div :class="['mild-file-upload', `mild-file-upload--${size}`]">
    <div
      ref="zone"
      role="group"
      :aria-label="label"
      :aria-describedby="rules ? `${baseId}-rules` : undefined"
      :data-disabled="disabled ? '' : undefined"
      :class="['mild-file-upload__dropzone', ui?.dropzone]"
    >
      <UploadIcon class="mild-file-upload__icon" />
      <p class="mild-file-upload__hint">{{ hint }}</p>
      <button
        ref="button"
        type="button"
        :disabled="disabled"
        :class="['mild-file-upload__button', ui?.button]"
        @click="input?.click()"
      >
        {{ buttonLabel }}
      </button>
      <p v-if="rules" :id="`${baseId}-rules`" :class="['mild-file-upload__rules', ui?.rules]">
        {{ rules }}
      </p>
      <input
        ref="input"
        type="file"
        hidden
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        class="mild-file-upload__input"
      />
    </div>
    <div role="alert" :class="['mild-file-upload__errors', ui?.errors]">
      <p v-for="rejection in rejections" :key="keyOf(rejection.file)">{{ rejection.message }}</p>
    </div>
    <ul
      ref="list"
      aria-label="Files"
      :aria-describedby="`${baseId}-keys`"
      :class="['mild-file-upload__list', ui?.list]"
      :hidden="state.value.value.length === 0"
    >
      <!-- The primitive moves the tab stop; rendered for the server markup. -->
      <li
        v-for="(file, index) in state.value.value"
        :key="keyOf(file)"
        data-file-item=""
        :data-file-name="file.name"
        :tabindex="index === 0 ? 0 : -1"
        :class="['mild-file-upload__item', ui?.item]"
      >
        <span class="mild-file-upload__name">{{ file.name }}</span>
        <span class="mild-file-upload__size">{{ formatBytes(file.size) }}</span>
        <Progress
          v-if="progress?.[file.name] !== undefined"
          :value="progress[file.name]"
          :label="`Uploading ${file.name}`"
          size="sm"
          class="mild-file-upload__progress"
        />
        <button
          type="button"
          tabindex="-1"
          :aria-label="`Remove ${file.name}`"
          :disabled="disabled"
          :class="['mild-file-upload__remove', ui?.remove]"
          @click="fileList?.remove(index)"
        >
          <XIcon />
        </button>
      </li>
    </ul>
    <p :id="`${baseId}-keys`" hidden>Press Delete to remove the focused file.</p>
  </div>
</template>
