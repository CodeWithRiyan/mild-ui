import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import { FileUpload, type FileUploadItem } from "@mild-ui/vue";

const MEGABYTE = 1024 * 1024;

const meta: Meta<typeof FileUpload> = {
  title: "Forms/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Pick files with a button or by dropping them. Files are validated against `accept`, `maxSize` and `maxFiles` (`@mild-ui/primitives/file-upload`); rejections are announced. You drive per-file progress by updating the items. Tests: `packages/vue/src/components/FileUpload/FileUpload.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    multiple: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onFiles-accepted": { action: "files-accepted" },
    "onFiles-rejected": { action: "files-rejected" },
  },
  args: { accept: "image/*,.pdf", maxSize: 5 * MEGABYTE },
  decorators: [() => ({ template: '<div style="width: 420px"><story /></div>' })],
};

export default meta;

type Story = StoryObj<typeof FileUpload>;

export const Default: Story = {};

export const SingleFile: Story = { args: { multiple: false, maxFiles: 1 } };

export const SimulatedUpload: Story = {
  render: (args) => ({
    components: { FileUpload },
    setup() {
      const items = ref<FileUploadItem[]>([]);
      const upload = (_files: File[], added: FileUploadItem[]): void => {
        for (const item of added) {
          let progress = 0;
          const timer = setInterval(() => {
            progress = Math.min(100, progress + 20);
            items.value = items.value.map((entry) =>
              entry.id === item.id
                ? { ...entry, progress, status: progress === 100 ? "done" : "uploading" }
                : entry,
            );
            if (progress === 100) clearInterval(timer);
          }, 300);
        }
      };
      return { args, items, upload };
    },
    template: `<FileUpload v-bind="args" v-model:items="items" @files-accepted="upload" />`,
  }),
};

/** No files yet. */
export const Empty: Story = {};

/** Files are uploading, each with its own progress. */
export const Loading: Story = {
  args: {
    defaultItems: [
      { id: "1", name: "report.pdf", size: 2 * MEGABYTE, status: "uploading", progress: 65 },
      { id: "2", name: "photo.png", size: MEGABYTE, status: "uploading", progress: 20 },
      { id: "3", name: "notes.pdf", size: 40_000, status: "done" },
    ],
  },
};

/** An upload failed and the service reported an error. */
export const ErrorState: Story = {
  args: {
    error: "The upload service is not reachable. Try again in a minute.",
    defaultItems: [
      { id: "1", name: "report.pdf", size: 2 * MEGABYTE, status: "error", error: "Upload failed" },
    ],
  },
};
