import type { Meta, StoryObj } from "@storybook/vue3";
import { FileUpload } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof FileUpload> = {
  title: "Components/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A drop zone with a "Choose files" button; `accept`, `maxSize` and `maxFiles` are checked with messages that say what is wrong ("photo.png is 12 MB; the limit is 5 MB."). The files are a list with the progress your app reports (`role="progressbar"`); the list is one tab stop, the arrows move, Delete or Backspace removes the focused file. Behaviour from `@mild-ui/primitives/file-upload`; keyboard contract: `packages/test-cases/src/keyboard/file-upload.keys.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    multiple: { control: "boolean" },
    disabled: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onReject: { action: "reject" },
  },
};

export default meta;

type Story = StoryObj<typeof FileUpload>;

const file = (name: string, size: number, type: string) =>
  new File([new Uint8Array(size)], name, { type });

export const Default: Story = {
  render: (args) => ({
    components: { FileUpload },
    setup: () => ({ args }),
    template: '<div class="w-96"><FileUpload v-bind="args" /></div>',
  }),
};

/** PDFs and images up to 5 MB, three at most. */
export const Rules: Story = {
  ...Default,
  args: { accept: ".pdf,image/*", maxSize: 5 * 1024 * 1024, maxFiles: 3 },
};

/** The progress your app reports, by file name; Delete removes the focused file. */
export const WithProgress: Story = {
  render: () => ({
    components: { FileUpload },
    setup: () => ({
      files: ref([
        file("report.pdf", 2_400_000, "application/pdf"),
        file("photo.png", 640_000, "image/png"),
        file("notes.txt", 1_200, "text/plain"),
      ]),
      progress: { "report.pdf": 100, "photo.png": 45, "notes.txt": 0 },
    }),
    template: '<div class="w-96"><FileUpload v-model="files" :progress="progress" /></div>',
  }),
};

export const Disabled: Story = {
  ...Default,
  args: { disabled: true },
};
