<!-- packages/vue/src/components/Stepper/Stepper.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { canNavigateTo, clampStep, describeStep, getStepStatus } from "@mild-ui/primitives/stepper";
import { useControllableState } from "../../composables/useControllableState";
import DataState from "../../internal/DataState.vue";
import { stepperVariants } from "../../utils/data-interaction";
import { CheckIcon, XIcon } from "../icons";
import type { StepperProps, StepperStatus } from "../../types/stepper";

// Progress through an ordered list of steps. The list is named by `label`, the current step is
// marked with `aria-current="step"`, and each step names its state in text (completed, current,
// upcoming, error) so colour is never the only signal. A polite live region announces the current
// step when it changes. With `clickable` the reachable steps are buttons; `linear` limits them
// to the steps already done. Use the `loading`, `error` and `empty` slots to customize the states.
const props = withDefaults(defineProps<StepperProps>(), {
  modelValue: undefined,
  defaultStep: 0,
  orientation: "horizontal",
  size: "md",
  clickable: false,
  linear: false,
  disabled: false,
  label: "Progress",
  getStatusText: (status: StepperStatus) =>
    ({ complete: "completed", current: "current", upcoming: "upcoming", error: "error" })[status],
  emptyMessage: "No steps",
  loading: false,
  loadingMessage: "Loading...",
  error: false,
  errorMessage: "Something went wrong",
  retryLabel: "Try again",
  onRetry: undefined,
});

const emit = defineEmits<{
  /** `v-model`: the step changed. */
  (e: "update:modelValue", step: number): void;
  /** The step changed. */
  (e: "change", step: number): void;
}>();

defineSlots<{
  empty?: () => unknown;
  loading?: () => unknown;
  error?: () => unknown;
}>();

const { state, set } = useControllableState<number>(
  () => props.modelValue,
  props.defaultStep,
  (step) => {
    emit("update:modelValue", step);
    emit("change", step);
  },
);
const current = computed(() => clampStep(state.value, props.steps.length));
const inState = computed(() => props.loading || props.error || props.steps.length === 0);
const errorSteps = computed(() => props.steps.flatMap((s, index) => (s.error ? [index] : [])));
const disabledSteps = computed(() =>
  props.steps.flatMap((s, index) => (s.disabled ? [index] : [])),
);
const rows = computed(() =>
  props.steps.map((step, index) => ({
    step,
    index,
    status: getStepStatus(index, current.value, errorSteps.value),
    reachable:
      !props.disabled &&
      canNavigateTo(index, current.value, {
        count: props.steps.length,
        linear: props.linear,
        disabledSteps: disabledSteps.value,
      }),
  })),
);

function goTo(index: number): void {
  if (index !== current.value) set(index);
}
</script>

<template>
  <div :aria-busy="loading || undefined" :class="stepperVariants({ size, orientation })">
    <DataState
      v-if="inState"
      block="mild-stepper"
      :loading="loading"
      :loading-message="loadingMessage"
      :error="error"
      :error-message="errorMessage"
      :retry-label="retryLabel"
      :on-retry="onRetry"
      :empty-message="emptyMessage"
    >
      <template v-if="$slots.loading" #loading><slot name="loading" /></template>
      <template v-if="$slots.error" #error><slot name="error" /></template>
      <template v-if="$slots.empty" #empty><slot name="empty" /></template>
    </DataState>
    <template v-else>
      <ol class="mild-stepper__list" :aria-label="label">
        <li
          v-for="row in rows"
          :key="row.step.id ?? row.index"
          :class="`mild-stepper__step mild-stepper__step--${row.status}`"
          :aria-current="row.index === current ? 'step' : undefined"
        >
          <component
            :is="clickable ? 'button' : 'div'"
            class="mild-stepper__trigger"
            v-bind="clickable ? { type: 'button', disabled: !row.reachable } : {}"
            @click="clickable && goTo(row.index)"
          >
            <span class="mild-stepper__indicator" aria-hidden="true">
              <CheckIcon v-if="row.status === 'complete'" />
              <XIcon v-else-if="row.status === 'error'" />
              <template v-else>{{ row.index + 1 }}</template>
            </span>
            <span class="mild-stepper__text">
              <span class="mild-stepper__label">{{ row.step.label }}</span>
              <span v-if="row.step.description" class="mild-stepper__description">
                {{ row.step.description }}
              </span>
              <span class="mild-stepper__step-status">{{ getStatusText(row.status) }}</span>
            </span>
          </component>
        </li>
      </ol>
      <span aria-live="polite" class="mild-stepper__status">
        {{ describeStep(current, steps.length, steps[current].label) }}
      </span>
    </template>
  </div>
</template>
