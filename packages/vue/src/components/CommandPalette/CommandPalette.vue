<!-- packages/vue/src/components/CommandPalette/CommandPalette.vue -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";
import { createHotkey, type HotkeyInstance } from "@mild-ui/primitives/command-palette";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { useControllableState } from "../../composables/useControllableState";
import { Dialog, DialogContent } from "../Dialog";
import CommandPaletteBody from "./CommandPaletteBody.vue";
import type { CommandItem, CommandPaletteProps } from "../../types/command-palette";

// Command palette: a dialog with a search field over a grouped list of commands. Ctrl/Cmd+K
// toggles it (change or disable with `shortcut`). Typing ranks the commands, Arrow keys move
// (wrapping), Enter runs the highlighted one and closes the palette, Escape closes it. The dialog
// comes from `Dialog`, the keyboard model from `@mild-ui/primitives/combobox`, and the ranking,
// grouping and shortcut from `@mild-ui/primitives/command-palette`.
// Attributes (class, style) go on the overlay.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CommandPaletteProps>(), {
  open: undefined,
  defaultOpen: false,
  shortcut: "mod+k",
  query: undefined,
  filter: undefined,
  loading: false,
  error: false,
  label: "Command palette",
  placeholder: "Type a command or search…",
  emptyMessage: "No results",
  loadingMessage: "Loading…",
  errorMessage: "Could not load the commands",
  formatResultCount: defaultFormatResultCount,
  container: null,
});

const emit = defineEmits<{
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
  /** `v-model:query` */
  (e: "update:query", query: string): void;
  /** A command ran; the palette closes by itself. */
  (e: "select", command: CommandItem): void;
}>();

const openState = useControllableState<boolean>(
  () => props.open,
  Boolean(props.defaultOpen),
  (next) => emit("update:open", next),
);

function run(command: CommandItem): void {
  command.onSelect?.(command);
  emit("select", command);
  openState.set(false);
}

let hotkey: HotkeyInstance | null = null;
function bindShortcut(): void {
  hotkey?.destroy();
  hotkey =
    props.shortcut === false
      ? null
      : createHotkey({
          combo: props.shortcut,
          onTrigger: () => openState.set(!openState.state.value),
        });
}
onMounted(bindShortcut);
watch(() => props.shortcut, bindShortcut);
onBeforeUnmount(() => hotkey?.destroy());
</script>

<template>
  <Dialog
    v-bind="$attrs"
    :open="openState.state.value"
    :container="container"
    class="mild-command-palette-overlay"
    @update:open="openState.set"
  >
    <DialogContent :aria-label="label" class="mild-command-palette">
      <CommandPaletteBody
        :commands="commands"
        :query="query"
        :filter="filter"
        :loading="loading"
        :error="error"
        :label="label"
        :placeholder="placeholder"
        :empty-message="emptyMessage"
        :loading-message="loadingMessage"
        :error-message="errorMessage"
        :format-result-count="formatResultCount"
        @update:query="emit('update:query', $event)"
        @run="run"
      />
    </DialogContent>
  </Dialog>
</template>
