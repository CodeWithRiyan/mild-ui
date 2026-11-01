import type { Meta, StoryObj } from "@storybook/vue3";
import { TreeView } from "@mild-ui/vue";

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

const meta: Meta = {
  title: "Data Display/TreeView",
  component: TreeView as unknown as Meta["component"],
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
  args: { nodes, label: "Files", defaultExpanded: ["src"] } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj;

const render: Story["render"] = (args) => ({
  components: { TreeView },
  setup: () => ({ args }),
  template: '<TreeView v-bind="args" />',
});

export const Default: Story = { render };

export const MultipleSelection: Story = { render, args: { selectionMode: "multiple" } };

export const Virtualized10000: Story = {
  render,
  args: { nodes: manyNodes, virtualized: true, height: 320, label: "Nodes", defaultExpanded: [] },
};

export const Empty: Story = { render, args: { nodes: [], emptyMessage: "No files" } };

export const Loading: Story = { render, args: { loading: true } };

export const Error: Story = { render, args: { error: true, onRetry: () => undefined } };
