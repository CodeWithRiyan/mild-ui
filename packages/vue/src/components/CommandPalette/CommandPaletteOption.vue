<!-- packages/vue/src/components/CommandPalette/CommandPaletteOption.vue -->
<script setup lang="ts">
import type { CommandItem } from "../../types/command-palette";

// One row of the command palette. The combobox keyboard model finds it by `role="option"` and
// `data-value`, and marks the highlighted row itself.
defineProps<{ command: CommandItem }>();
</script>

<template>
  <div
    role="option"
    :data-value="command.id"
    :aria-selected="false"
    :aria-disabled="command.disabled || undefined"
    class="mild-command-palette__option"
  >
    <span>{{ command.label }}</span>
    <kbd v-if="command.shortcut" class="mild-command-palette__shortcut">{{ command.shortcut }}</kbd>
  </div>
</template>
