<!-- packages/vue/src/internal/DataState.vue -->
<script setup lang="ts">
// The empty, loading and error states every data component shows in place of its content. Class
// names follow the component's BEM block: `<block>__message` and `<block>__retry`. Render it
// only when one of the three applies; the caller forwards its own `loading`, `error` and `empty`
// slots so each state stays customizable.
import { Spinner } from "../components/Spinner";

defineProps<{
  /** BEM block of the component, such as `"mild-stepper"`. */
  block: string;
  loading: boolean;
  loadingMessage: string;
  error: boolean;
  errorMessage: string;
  retryLabel: string;
  onRetry?: () => void;
  emptyMessage: string;
}>();
</script>

<template>
  <slot v-if="loading" name="loading"><Spinner size="sm" :label="loadingMessage" /></slot>
  <slot v-else-if="error" name="error">
    <div role="alert" :class="`${block}__message`">
      <span>{{ errorMessage }}</span>
      <button v-if="onRetry" type="button" :class="`${block}__retry`" @click="onRetry">
        {{ retryLabel }}
      </button>
    </div>
  </slot>
  <slot v-else name="empty">
    <p :class="`${block}__message`">{{ emptyMessage }}</p>
  </slot>
</template>
