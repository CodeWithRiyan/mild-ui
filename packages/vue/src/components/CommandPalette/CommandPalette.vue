<!-- packages/vue/src/components/CommandPalette/CommandPalette.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createCombobox } from "@mild-ui/primitives/combobox";
import { createHotkey, type HotkeyInstance } from "@mild-ui/primitives/hotkey";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { useId } from "../../composables/useId";
import Dialog from "../Dialog/Dialog.vue";
import DialogContent from "../Dialog/DialogContent.vue";
import { SearchIcon } from "../icons";
import ComboboxList from "../Combobox/ComboboxList.vue";
import { defaultFilter } from "../Combobox/shared";
import type { CommandItem, CommandPaletteProps } from "../../types/composite";

// A dialog to find and run a command (`v-model:open`): Ctrl+K or ⌘K (`hotkey`,
// `@mild-ui/primitives/hotkey`) opens it with focus in a search combobox; the listbox of `items`,
// grouped, is always shown and the first match is active (`@mild-ui/primitives/combobox`,
// inline). The arrows move, typing filters, Enter (or a click) runs the command (its `onSelect`,
// then `select` is emitted) and closes; Escape clears the search, then closes. The Dialog
// (`@mild-ui/primitives/dialog`, on the overlay stack) returns focus to where it was.
// Attributes (class, style) go to the dialog panel.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<CommandPaletteProps>(), {
  open: undefined,
  defaultOpen: false,
  hotkey: "k",
  label: "Command palette",
  placeholder: "Type a command or search…",
  emptyMessage: "No results",
  filter: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
  /** The value of the command that was run. */
  (e: "select", value: string): void;
}>();

const openState = useControllable(
  () => props.open,
  props.defaultOpen,
  (next) => emit("update:open", next),
);
const query = ref("");
const body = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const listboxId = `${useId()}-listbox`;
const visible = computed(() =>
  props.items.filter((item: CommandItem) => (props.filter ?? defaultFilter)(item, query.value)),
);

function close(): void {
  query.value = "";
  openState.set(false);
}

function run(value: string): void {
  const item = props.items.find((entry) => entry.value === value) as CommandItem;
  item.onSelect?.();
  emit("select", value);
  close();
}

let hotkey: HotkeyInstance | null = null;
function bindHotkey(): void {
  hotkey?.destroy();
  hotkey = null;
  if (props.hotkey === false) return;
  hotkey = createHotkey({
    key: props.hotkey,
    onTrigger: () => (openState.value.value ? close() : openState.set(true)),
  });
}
onMounted(bindHotkey);
watch(() => props.hotkey, bindHotkey);
onBeforeUnmount(() => hotkey?.destroy());

const { instance: combobox } = useMachine(
  body,
  (element, options) =>
    createCombobox({
      input: element.querySelector<HTMLInputElement>(".mild-command-palette__input")!,
      listbox: element.querySelector<HTMLElement>('[role="listbox"]')!,
      inline: true,
      autoHighlight: true,
      ...options,
    }),
  () => ({
    onInputChange: (text: string) => {
      query.value = text;
    },
    onSelect: run,
  }),
);
// The commands are re-read once they are rendered (not inside the primitive's callbacks, before
// the DOM is patched): they are rendered in the dialog's slot, so a post-flush watch, not this
// component's onUpdated. The body mounts with the dialog: watching the instance covers that.
watch([combobox, visible], ([instance]) => instance?.refresh(), { flush: "post" });

const emptyText = computed(() => (visible.value.length === 0 ? props.emptyMessage : ""));
</script>

<template>
  <Dialog
    :open="openState.value.value"
    :initial-focus="() => input"
    :class="['mild-command-palette-overlay', ui?.overlay]"
    @update:open="(next: boolean) => (next ? openState.set(true) : close())"
  >
    <DialogContent :aria-label="label" v-bind="$attrs" class="mild-command-palette">
      <div ref="body" class="mild-command-palette__body">
        <div :class="['mild-command-palette__search', ui?.search]">
          <SearchIcon class="mild-command-palette__search-icon" />
          <!-- The primitive keeps these up to date. -->
          <input
            ref="input"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            :aria-controls="listboxId"
            aria-label="Search commands"
            autocomplete="off"
            spellcheck="false"
            :placeholder="placeholder"
            :value="query"
            :class="['mild-command-palette__input', ui?.input]"
            @input="query = ($event.target as HTMLInputElement).value"
          />
        </div>
        <ComboboxList
          :id="listboxId"
          block="mild-command-palette"
          label="Commands"
          :options="visible"
          :all-options="items"
          :is-selected="() => false"
          :ui="ui"
        >
          <template #option="{ option }">
            <span class="mild-command-palette__label">{{ option.label }}</span>
            <kbd v-if="option.shortcut" aria-hidden="true" class="mild-command-palette__shortcut">{{
              option.shortcut
            }}</kbd>
          </template>
        </ComboboxList>
        <div :class="['mild-command-palette__empty', ui?.empty]" role="status">{{ emptyText }}</div>
      </div>
    </DialogContent>
  </Dialog>
</template>
