<!-- packages/vue/src/components/FileUpload/FileUploadList.vue -->
<script setup lang="ts">
import { formatFileSize } from "@mild-ui/primitives/file-upload";
import { CheckCircleIcon, XCircleIcon, XIcon } from "../icons";
import Progress from "../Progress/Progress.vue";
import type { FileUploadItem, FileUploadLabels } from "../../types/file-upload";

// The files of a `FileUpload`: name, size, per-file progress and a remove button.
defineProps<{
  items: readonly FileUploadItem[];
  labels: FileUploadLabels;
  locale?: string;
  disabled: boolean;
}>();

const emit = defineEmits<{ (e: "remove", item: FileUploadItem): void }>();
</script>

<template>
  <ul class="mild-file-upload__list">
    <li
      v-for="item in items"
      :key="item.id"
      :class="['mild-file-upload__item', `mild-file-upload__item--${item.status ?? 'pending'}`]"
    >
      <div class="mild-file-upload__meta">
        <span class="mild-file-upload__name">{{ item.name }}</span>
        <span class="mild-file-upload__size">{{ formatFileSize(item.size, locale) }}</span>
        <span
          v-if="item.status === 'error'"
          class="mild-file-upload__status mild-file-upload__status--error"
        >
          <XCircleIcon aria-hidden="true" /> {{ item.error }}
        </span>
        <span
          v-else-if="item.status === 'done'"
          class="mild-file-upload__status mild-file-upload__status--done"
        >
          <CheckCircleIcon aria-hidden="true" /> {{ labels.done }}
        </span>
      </div>
      <Progress
        v-if="item.status === 'uploading'"
        size="sm"
        :value="item.progress ?? 0"
        :label="`${item.name} upload progress`"
        show-value
      />
      <button
        type="button"
        class="mild-file-upload__remove"
        :disabled="disabled"
        :aria-label="`${labels.remove} ${item.name}`"
        @click="emit('remove', item)"
      >
        <XIcon aria-hidden="true" />
      </button>
    </li>
  </ul>
</template>
