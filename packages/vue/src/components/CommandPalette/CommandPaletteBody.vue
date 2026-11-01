<!-- packages/vue/src/components/CommandPalette/CommandPaletteBody.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { createCombobox } from "@mild-ui/primitives/combobox";
import { filterCommands, groupCommands } from "@mild-ui/primitives/command-palette";
import { cn } from "../../utils/cn";
import { useControllableState } from "../../composables/useControllableState";
import { useId } from "../../composables/useId";
import { useMachine } from "../../composables/useMachine";
import { SearchIcon } from "../icons";
import CommandPaletteOption from "./CommandPaletteOption.vue";
import type { CommandFilter, CommandItem } from "../../types/command-palette";

// The inside of the palette: the search field, the grouped list and the status line. It only
// exists while the palette is open, so the search text starts empty every time.
const props = defineProps<{
  commands: readonly CommandItem[];
  query?: string;
  filter?: CommandFilter | null;
  loading: boolean;
  error: boolean;
  label: string;
  placeholder: string;
  emptyMessage: string;
  loadingMessage: string;
  errorMessage: string;
  formatResultCount: (count: number) => string;
}>();

const emit = defineEmits<{
  (e: "update:query", query: string): void;
  /** A command ran (Enter or click). */
  (e: "run", command: CommandItem): void;
}>();

const search = useControllableState<string>(
  () => props.query,
  "",
  (next) => emit("update:query", next),
);
const baseId = useId();
const listId = `${baseId}-list`;
const input = ref<HTMLInputElement | null>(null);
const list = ref<HTMLElement | null>(null);

const filtered = computed(() => {
  if (props.filter === null) return [...props.commands];
  return (props.filter ?? filterCommands)(props.commands, search.state.value);
});
const groups = computed(() => groupCommands(filtered.value));
const message = computed(() => {
  if (props.error) return props.errorMessage;
  if (filtered.value.length > 0) return null;
  return props.loading ? props.loadingMessage : props.emptyMessage;
});

function run(id: string): void {
  // The keyboard model only offers enabled rows, so a match is always runnable.
  const command = props.commands.find((candidate) => candidate.id === id);
  if (command) emit("run", command);
}

useMachine(
  input,
  (element: HTMLInputElement, handlers) =>
    createCombobox({
      input: element,
      listId,
      isOpen: () => true,
      getList: () => list.value,
      autoHighlight: true,
      loop: true,
      ...handlers,
    }),
  () => ({ onSelect: run }),
  (instance) => instance.refresh(),
);
</script>

<template>
  <div class="mild-command-palette__search">
    <SearchIcon />
    <input
      ref="input"
      type="text"
      class="mild-command-palette__input"
      :aria-label="label"
      :placeholder="placeholder"
      :value="search.state.value"
      @input="search.set(($event.target as HTMLInputElement).value)"
    />
  </div>
  <div
    :id="listId"
    ref="list"
    role="listbox"
    :aria-label="label"
    :aria-busy="loading || undefined"
    class="mild-command-palette__list"
  >
    <template v-for="(section, index) in groups" :key="section.group ?? `ungrouped-${index}`">
      <div
        v-if="section.group !== undefined"
        role="group"
        :aria-labelledby="`${baseId}-${index}`"
        class="mild-command-palette__group"
      >
        <div :id="`${baseId}-${index}`" class="mild-command-palette__heading">
          {{ section.group }}
        </div>
        <CommandPaletteOption
          v-for="command in section.items"
          :key="command.id"
          :command="command"
        />
      </div>
      <template v-else>
        <CommandPaletteOption
          v-for="command in section.items"
          :key="command.id"
          :command="command"
        />
      </template>
    </template>
  </div>
  <div
    v-if="message"
    :class="cn('mild-command-palette__status', error && 'mild-command-palette__status--error')"
  >
    {{ message }}
  </div>
  <span role="status" aria-live="polite" class="mild-command-palette__announcer">
    {{ message ?? formatResultCount(filtered.length) }}
  </span>
</template>
