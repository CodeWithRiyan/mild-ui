<!-- apps/playground-vue/src/sections/CompositeShowcase.vue -->
<!-- The composite inputs, a drawer and the command palette (Ctrl+K / ⌘K). -->
<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  ColorPicker,
  Combobox,
  CommandPalette,
  Container,
  CopyButton,
  DialogBody,
  DialogCloseButton,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  FileUpload,
  Flex,
  Heading,
  MultiSelect,
  Stack,
  TagsInput,
  Text,
} from "@mild-ui/vue";

const FRAMEWORKS = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "Solid" },
];

const COMMANDS = [
  { value: "top", label: "Go to the top", group: "Navigation" },
  { value: "theme", label: "Switch the theme", group: "Actions" },
];

const framework = ref<string | null>("vue");
const color = ref("#3366cc");
const files = ref<File[]>([]);
const drawerOpen = ref(false);
const paletteOpen = ref(false);
const command = ref<string | null>(null);
</script>

<template>
  <Container
    as="section"
    size="md"
    padding="0"
    aria-labelledby="composites-heading"
    class="playground__card"
  >
    <Stack gap="4">
      <Heading id="composites-heading" :level="2" size="lg">Composite inputs</Heading>
      <Combobox v-model="framework" aria-label="Framework" :options="FRAMEWORKS" />
      <MultiSelect aria-label="Also used" :options="FRAMEWORKS" :default-value="['react']" />
      <TagsInput aria-label="Topics" :default-value="['design', 'tokens']" />
      <Flex gap="4" wrap align="flex-start">
        <ColorPicker v-model="color" label="Accent" />
        <Stack gap="3">
          <CopyButton :value="color" label="Copy the colour" />
          <Button variant="outline" @click="drawerOpen = true">Open the drawer</Button>
          <Button variant="outline" @click="paletteOpen = true">Commands (Ctrl+K)</Button>
          <Text as="p" font-size="sm" color="muted">Last command: {{ command ?? "none" }}</Text>
        </Stack>
      </Flex>
      <FileUpload v-model="files" accept=".pdf,image/*" :max-size="5 * 1024 * 1024" />
    </Stack>
    <Drawer v-model:open="drawerOpen" side="right">
      <DrawerContent>
        <DialogHeader>
          <DialogTitle>Drawer</DialogTitle>
          <DialogCloseButton />
        </DialogHeader>
        <DialogBody>
          <Text as="p">A dialog from the side of the screen.</Text>
        </DialogBody>
      </DrawerContent>
    </Drawer>
    <CommandPalette v-model:open="paletteOpen" :items="COMMANDS" @select="command = $event" />
  </Container>
</template>
