import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { FileUpload, type FileUploadItem } from "@mild-ui/react";

const MEGABYTE = 1024 * 1024;

const meta = {
  title: "Forms/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Pick files with a button or by dropping them. Files are validated against `accept`, `maxSize` and `maxFiles` (`@mild-ui/primitives/file-upload`); rejections are announced. You drive per-file progress by updating the items. Tests: `packages/react/src/components/FileUpload/FileUpload.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    multiple: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onFilesAccepted: { action: "filesAccepted" },
    onFilesRejected: { action: "filesRejected" },
  },
  args: { accept: "image/*,.pdf", maxSize: 5 * MEGABYTE },
  decorators: [
    (Story) => (
      <div style={{ width: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const SingleFile = { args: { multiple: false, maxFiles: 1 } } satisfies Story;

export const SimulatedUpload = {
  render: (args) => {
    const [items, setItems] = React.useState<FileUploadItem[]>([]);
    const upload = (added: FileUploadItem[]): void => {
      for (const item of added) {
        let progress = 0;
        const timer = setInterval(() => {
          progress = Math.min(100, progress + 20);
          setItems((current) =>
            current.map((entry) =>
              entry.id === item.id
                ? { ...entry, progress, status: progress === 100 ? "done" : "uploading" }
                : entry,
            ),
          );
          if (progress === 100) clearInterval(timer);
        }, 300);
      }
    };
    return (
      <FileUpload
        {...args}
        items={items}
        onItemsChange={setItems}
        onFilesAccepted={(_files, added) => upload(added)}
      />
    );
  },
} satisfies Story;

/** No files yet. */
export const Empty = {} satisfies Story;

/** Files are uploading, each with its own progress. */
export const Loading = {
  args: {
    defaultItems: [
      { id: "1", name: "report.pdf", size: 2 * MEGABYTE, status: "uploading", progress: 65 },
      { id: "2", name: "photo.png", size: MEGABYTE, status: "uploading", progress: 20 },
      { id: "3", name: "notes.pdf", size: 40_000, status: "done" },
    ],
  },
} satisfies Story;

/** An upload failed and the service reported an error. */
export const ErrorState = {
  args: {
    error: "The upload service is not reachable. Try again in a minute.",
    defaultItems: [
      { id: "1", name: "report.pdf", size: 2 * MEGABYTE, status: "error", error: "Upload failed" },
    ],
  },
} satisfies Story;
