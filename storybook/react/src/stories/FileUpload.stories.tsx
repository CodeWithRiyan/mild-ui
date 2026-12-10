import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { FileUpload } from "@mild-ui/react";

const meta = {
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
    onValueChange: { action: "valueChange" },
    onReject: { action: "reject" },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

const file = (name: string, size: number, type: string) =>
  new File([new Uint8Array(size)], name, { type });

export const Default = {
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
} satisfies Story;

/** PDFs and images up to 5 MB, three at most. */
export const Rules = {
  args: { accept: ".pdf,image/*", maxSize: 5 * 1024 * 1024, maxFiles: 3 },
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
} satisfies Story;

function ProgressDemo() {
  const [files, setFiles] = useState(() => [
    file("report.pdf", 2_400_000, "application/pdf"),
    file("photo.png", 640_000, "image/png"),
    file("notes.txt", 1_200, "text/plain"),
  ]);
  return (
    <div className="w-96">
      <FileUpload
        value={files}
        onValueChange={setFiles}
        progress={{ "report.pdf": 100, "photo.png": 45, "notes.txt": 0 }}
      />
    </div>
  );
}

/** The progress your app reports, by file name; Delete removes the focused file. */
export const WithProgress = {
  render: () => <ProgressDemo />,
} satisfies Story;

export const Disabled = {
  args: { disabled: true },
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
} satisfies Story;
