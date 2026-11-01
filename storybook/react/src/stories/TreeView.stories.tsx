import type { Meta, StoryObj } from "@storybook/react";
import { TreeView } from "@mild-ui/react";

const nodes = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.tsx" },
      { id: "lib", label: "lib", children: [{ id: "util", label: "util.ts" }] },
    ],
  },
  { id: "docs", label: "docs", disabled: true },
  { id: "readme", label: "README.md" },
];

const manyNodes = Array.from({ length: 10_000 }, (_, index) => ({
  id: `n${index}`,
  label: `Node ${index + 1}`,
}));

const meta = {
  title: "Data Display/TreeView",
  component: TreeView,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A hierarchical list that follows the WAI-ARIA tree pattern: one tab stop, Arrow keys, Right and Left to open and close, Home and End, `*`, typing to jump, Enter or Space to select. Set `virtualized` for thousands of rows; it windows the flat rows with `@mild-ui/primitives/virtual-list`. Tree logic lives in `@mild-ui/primitives/tree`.",
      },
    },
  },
  argTypes: { size: { control: "radio", options: ["sm", "md", "lg"] } },
  args: { nodes, label: "Files", defaultExpanded: ["src"] },
} satisfies Meta<typeof TreeView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const MultipleSelection = { args: { selectionMode: "multiple" } } satisfies Story;

export const Virtualized10000 = {
  args: { nodes: manyNodes, virtualized: true, height: 320, label: "Nodes", defaultExpanded: [] },
} satisfies Story;

export const Empty = { args: { nodes: [], emptyMessage: "No files" } } satisfies Story;

export const Loading = { args: { loading: true } } satisfies Story;

export const Error = { args: { error: true, onRetry: () => undefined } } satisfies Story;
